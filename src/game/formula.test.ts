import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import type { GamePrompt, PromptInput, RoundState } from './types';

function expressionSteps(name: string): PromptInput[] {
  return [
    ...`=${name}(`.split('').map(character => ({
      code: character === '=' ? 'Equal' : character === '(' ? 'Digit9' : `Key${character}`,
      label: character,
      character,
    })),
    { code: 'ArrowUp', label: '↑' },
    { code: 'ArrowUp', label: 'Ctrl + Shift + ↑', chord: ['Control', 'Shift', 'ArrowUp'] },
    { code: 'Digit0', label: ')', character: ')' },
    { code: 'Enter', label: 'Enter' },
  ];
}

function formulaPrompt(name = 'AVERAGE'): GamePrompt {
  return {
    kind: 'formula', id: name.toLowerCase(), title: name, instruction: 'Follow the displayed expression and select its range.',
    keys: expressionSteps(name), basePoints: 60_000, deadlineMs: 30_000,
    sheet: { heading: 'Margins', formula: '', selection: [4], rows: [{ label: 'Average', before: '', after: '25%' }] },
    callout: 'FORMULA FLOW!',
  };
}

function start(prompt = formulaPrompt(), durationMs = 90_000): RoundState {
  return roundReducer(createRound({ prompts: [prompt], durationMs }), { type: 'start' });
}

function down(state: RoundState, code: string, key?: string): RoundState {
  return roundReducer(state, { type: 'keyDown', code, key });
}

function up(state: RoundState, code: string): RoundState {
  return roundReducer(state, { type: 'keyUp', code });
}

function tap(state: RoundState, code: string, key?: string): RoundState {
  return up(down(state, code, key), code);
}

function typePrefix(state: RoundState, name = 'AVERAGE'): RoundState {
  for (const step of expressionSteps(name).slice(0, name.length + 2)) {
    state = tap(state, step.code, step.character?.toLowerCase());
  }
  return state;
}

function selectRange(state: RoundState): RoundState {
  state = tap(state, 'ArrowUp');
  state = down(down(down(state, 'ControlLeft'), 'ShiftLeft'), 'ArrowUp');
  return up(up(up(state, 'ControlLeft'), 'ShiftLeft'), 'ArrowUp');
}

function finish(state: RoundState): RoundState {
  return tap(tap(state, 'Digit0', ')'), 'Enter');
}

describe('keyboard-built formulas', () => {
  it('accepts lowercase formula characters, keyboard selection and Enter with formula-tier scoring', () => {
    let state = typePrefix(start());
    expect(state.acceptedKeys.length).toBe(9);
    state = selectRange(state);
    expect(state.acceptedKeys.length).toBe(11);
    expect(state.score).toBe(0);
    state = roundReducer(state, { type: 'tick', elapsedMs: 6_000 });
    state = finish(state);
    expect(state.phase).toBe('success');
    expect(state.score).toBe(108_000);
    expect(state.completions).toBe(1);
    expect(state.streak).toBe(1);
  });
  it('preserves typed progress through wrong characters and requires the actual punctuation character', () => {
    let state = tap(start(), 'Equal', '=');
    state = tap(state, 'KeyX', 'x');
    expect(state.acceptedKeys).toEqual(['Equal']);
    expect(state.errors).toBe(1);
    for (const letter of 'AVERAGE') state = tap(state, `Key${letter}`, letter);
    state = tap(state, 'Digit9', '9');
    expect(state.acceptedKeys.length).toBe(8);
    state = down(state, 'ShiftRight');
    state = tap(state, 'Digit9', '(');
    state = up(state, 'ShiftRight');
    expect(state.acceptedKeys.length).toBe(9);
    state = finish(selectRange(state));
    expect(state.phase).toBe('success');
    expect(state.score).toBe(120_000);
    expect(state.streak).toBe(0);
  });

  it('accepts an ordered chord in reverse constituent order but requires a fresh navigation press', () => {
    let state = typePrefix(start());
    state = down(state, 'ArrowUp');
    state = down(down(state, 'ControlLeft'), 'ShiftLeft');
    expect(state.acceptedKeys.length).toBe(10);
    state = up(up(up(state, 'ArrowUp'), 'ControlLeft'), 'ShiftLeft');
    state = down(down(down(state, 'ArrowUp'), 'ShiftRight'), 'ControlRight');
    expect(state.acceptedKeys.length).toBe(11);
    state = up(up(up(state, 'ArrowUp'), 'ControlRight'), 'ShiftRight');
    state = finish(state);
    expect(state.phase).toBe('success');
  });

  it('ignores repeated/composing input and retains progress through pause while blocking stale modifiers', () => {
    let state = tap(start(), 'Equal', '=');
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA', key: 'a', isComposing: true });
    expect(state.acceptedKeys.length).toBe(1);
    state = down(state, 'KeyA', 'a');
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA', key: 'a', repeat: true });
    expect(state.acceptedKeys.length).toBe(2);
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'tick', elapsedMs: 20_000 });
    expect(state.promptRemainingMs).toBe(30_000);
    state = roundReducer(state, { type: 'resume' });
    state = down(state, 'ShiftLeft');
    state = roundReducer(state, { type: 'tick', elapsedMs: 3_000 });
    state = tap(state, 'KeyV', 'V');
    expect(state.acceptedKeys.length).toBe(2);
    state = up(state, 'ShiftLeft');
    for (const letter of 'VERAGE') state = tap(state, `Key${letter}`, letter);
    state = tap(state, 'Digit9', '(');
    state = finish(selectRange(state));
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
  });

  it('uses the same input steps for a second function supplied entirely as content', () => {
    let state = typePrefix(start(formulaPrompt('MIN')), 'MIN');
    state = finish(selectRange(state));
    expect(state.phase).toBe('success');
    expect(state.score).toBe(120_000);
    state = roundReducer(state, { type: 'tick', elapsedMs: 1_099 });
    expect(state.phase).toBe('success');
    state = roundReducer(state, { type: 'tick', elapsedMs: 1 });
    expect(state.phase).toBe('playing');
    expect(state.promptRemainingMs).toBe(30_000);
  });

  it('awards nothing for an unfinished formula at round zero or a formula prompt deadline', () => {
    let state = selectRange(typePrefix(start(formulaPrompt(), 1_000)));
    state = roundReducer(state, { type: 'tick', elapsedMs: 1_000 });
    state = finish(state);
    expect(state.phase).toBe('results');
    expect(state.completions).toBe(0);
    expect(state.score).toBe(0);
    state = typePrefix(start());
    state = roundReducer(state, { type: 'tick', elapsedMs: 30_000 });
    expect(state.timeouts).toBe(1);
    expect(state.acceptedKeys).toEqual([]);
    expect(state.score).toBe(0);
  });

  it('does not treat a previously accepted letter held during countdown as fresh rollover input', () => {
    let state = tap(tap(start(), 'Equal', '='), 'KeyA', 'a');
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'resume' });
    state = down(state, 'KeyA', 'a');
    state = roundReducer(state, { type: 'tick', elapsedMs: 3_000 });
    state = tap(state, 'KeyV', 'v');
    expect(state.acceptedKeys.length).toBe(2);
    state = up(state, 'KeyA');
    state = tap(state, 'KeyV', 'v');
    expect(state.acceptedKeys.length).toBe(3);
  });

});
