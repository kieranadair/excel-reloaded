import { expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import type { GamePrompt, RoundState } from './types';

function entry(id: string, formula = false, themed = false): GamePrompt {
  return {
    id, kind: formula ? 'formula' : 'ordered', title: id, instruction: 'Press A.',
    keys: [{ code: 'KeyA', label: 'A' }], basePoints: 10_000, deadlineMs: 5_000,
    sheet: { heading: 'Model', formula: '', selection: [0], rows: [{ label: 'Value', before: '1', after: '2' }] },
    callout: 'APPLIED!', ...(themed ? { theme: { id: 'formulas', label: 'Formula run', callout: 'FORMULA RUN!' } } : {}),
  };
}
function start(prompts: GamePrompt[], random = () => .1, chance = 0) {
  return roundReducer(createRound({ prompts, random, themedRunChance: chance, durationMs: 1_000_000 }), { type: 'start' });
}
function next(state: RoundState) {
  state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
  state = roundReducer(state, { type: 'keyUp', code: 'KeyA' });
  return roundReducer(state, { type: 'tick', elapsedMs: 1100 });
}

it('includes the first prompt in shuffled four-shortcut/one-formula ordinary cycles', () => {
  const prompts = [...Array.from({ length: 4 }, (_, i) => entry(`shortcut-${i}`)), ...Array.from({ length: 3 }, (_, i) => entry(`formula-${i}`, true))];
  let state = start(prompts);
  const seen: GamePrompt[] = [];
  for (let i = 0; i < 60; i++) { seen.push(state.prompt); state = next(state); }
  for (let i = 0; i < seen.length; i += 5) {
    expect(seen.slice(i, i + 5).filter(prompt => prompt.kind === 'formula')).toHaveLength(1);
  }
  for (const formula of [false, true]) {
    const group = seen.filter(prompt => (prompt.kind === 'formula') === formula);
    const size = formula ? 3 : 4;
    for (let i = 0; i < group.length; i += size) expect(new Set(group.slice(i, i + size).map(prompt => prompt.id)).size).toBe(size);
  }
  expect(seen.every((prompt, i) => i === 0 || prompt.id !== seen[i - 1].id)).toBe(true);
});

it('pauses ordinary category quota for formula rings and consumes their shared group inventory', () => {
  const shortcuts = Array.from({ length: 8 }, (_, i) => entry(`shortcut-${i}`));
  const formulas = Array.from({ length: 12 }, (_, i) => entry(`formula-${i}`, true, true));
  let state = start([...shortcuts, ...formulas], () => .1, 1);
  const ordinary: string[] = [];
  const formulaDraws: string[] = [];
  let ringPrompts = 0;
  for (let i = 0; i < 30; i++) {
    if (state.themedRun) ringPrompts++;
    else ordinary.push(state.prompt.kind);
    if (state.prompt.kind === 'formula') formulaDraws.push(state.prompt.id);
    state = next(state);
  }
  expect(ringPrompts).toBeGreaterThanOrEqual(5);
  for (let i = 0; i + 5 <= ordinary.length; i += 5) expect(ordinary.slice(i, i + 5).filter(kind => kind === 'formula')).toHaveLength(1);
  expect(new Set(formulaDraws.slice(0, 12)).size).toBe(12);
});

it('uses a single available category and avoids a singleton formula repeating at a category-cycle boundary', () => {
  for (const formula of [false, true]) {
    let state = start([entry('one', formula), entry('two', formula)]);
    const ids: string[] = [];
    for (let i = 0; i < 12; i++) { ids.push(state.prompt.id); state = next(state); }
    expect(ids.every((id, i) => i === 0 || id !== ids[i - 1])).toBe(true);
  }
  let state = start([entry('shortcut-a'), entry('shortcut-b'), entry('only-formula', true)], () => .999);
  let previous = '';
  for (let i = 0; i < 40; i++) {
    expect(state.prompt.id).not.toBe(previous);
    previous = state.prompt.id;
    state = next(state);
  }
});
