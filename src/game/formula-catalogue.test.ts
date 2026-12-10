import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import { FORMULA_PROMPTS } from './formula-content';
import type { RoundState } from './types';

function start(id: string): RoundState {
  return roundReducer(createRound({ prompts: [FORMULA_PROMPTS.find(prompt => prompt.id === id)!] }), { type: 'start' });
}
function tap(state: RoundState, code: string, key?: string): RoundState {
  return roundReducer(roundReducer(state, { type: 'keyDown', code, key }), { type: 'keyUp', code });
}
function text(state: RoundState, value: string): RoundState {
  const codes: Record<string, string> = { '=': 'Equal', '(': 'Digit9', ')': 'Digit0', ',': 'Comma', '"': 'Quote', '<': 'Comma' };
  for (const character of value) state = tap(state, codes[character] ?? (/\d/.test(character) ? `Digit${character}` : `Key${character.toUpperCase()}`), character);
  return state;
}
function chord(state: RoundState, ...codes: string[]): RoundState {
  for (const code of [...codes].reverse()) state = roundReducer(state, { type: 'keyDown', code });
  for (const code of codes) state = roundReducer(state, { type: 'keyUp', code });
  return state;
}
function upRange(state: RoundState, count: number): RoundState {
  state = tap(state, 'ArrowUp');
  for (let index = 1; index < count; index += 1) state = chord(state, 'ShiftLeft', 'ArrowUp');
  return state;
}
function conditional(state: RoundState): RoundState {
  state = text(state, '=sumif(');
  state = tap(tap(state, 'ArrowLeft'), 'ArrowLeft');
  state = upRange(state, 3);
  state = text(state, ',"Debt",');
  state = upRange(tap(state, 'ArrowLeft'), 3);
  return text(state, ')');
}
function lookup(state: RoundState): RoundState {
  state = tap(text(state, '=xlookup('), 'ArrowLeft');
  state = text(state, ',');
  state = tap(upRange(tap(state, 'ArrowLeft'), 4), 'F4');
  state = text(state, ',');
  state = tap(upRange(state, 4), 'F4');
  return text(state, ')');
}

describe('six formula catalogue workflows', () => {
  for (const [id, name] of [['average-margin', 'average'], ['min-margin', 'min'], ['max-margin', 'max']]) {
    it(`builds ${name} with its keyboard-selected margin range and no anchoring step`, () => {
      let state = text(start(id), `=${name}(`);
      state = tap(state, 'ArrowUp');
      state = chord(state, 'ControlLeft', 'ShiftLeft', 'ArrowUp');
      state = text(state, ')');
      expect(state.phase).toBe('playing');
      expect(state.score).toBe(0);
      state = tap(state, 'Enter');
      expect(state.phase).toBe('success');
      expect(state.errors).toBe(0);
      expect(state.prompt.keys.some(step => step.code === 'F4')).toBe(false);
    });
  }
  it('builds SUMIF using two selected ranges and a quoted criterion before Enter', () => {
    let state = conditional(start('sumif-debt'));
    expect(state.phase).toBe('playing');
    expect(state.score).toBe(0);
    state = tap(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
    expect(state.prompt.sheet.frames!.at(-1)!.formula).toBe('=SUMIF(B2:B4,"Debt",C2:C4)');
  });
  it('builds COUNTIF with a selected range and actual quote/operator characters', () => {
    let state = text(start('countif-negative'), '=countif(');
    state = upRange(state, 4);
    state = text(state, ',"<0")');
    state = tap(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
  });
  it('builds XLOOKUP with a selected lookup cell and anchored data ranges', () => {
    let state = lookup(start('xlookup-rate'));
    expect(state.phase).toBe('playing');
    expect(state.score).toBe(0);
    state = tap(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
    expect(state.prompt.sheet.frames!.at(-1)!.formula).toBe('=XLOOKUP(B6,$B$2:$B$5,$C$2:$C$5)');
  });
  it('keeps a conditional expression after a wrong criterion character and resumes it after pause', () => {
    let state = upRange(text(start('countif-negative'), '=COUNTIF('), 4);
    state = text(state, ',');
    const accepted = state.acceptedKeys.length;
    state = tap(state, 'Quote', "'");
    expect(state.acceptedKeys.length).toBe(accepted);
    expect(state.errors).toBe(1);
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'tick', elapsedMs: 20_000 });
    state = roundReducer(state, { type: 'resume' });
    state = roundReducer(state, { type: 'tick', elapsedMs: 3_000 });
    state = tap(text(state, '"<0")'), 'Enter');
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
  });
});
