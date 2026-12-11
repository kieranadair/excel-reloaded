import { expect, it } from 'vitest';
import { AUDIT_PROMPTS } from './audit-content';
import { createRound, roundReducer } from './round';
import type { RoundState } from './types';

const physicalCode = (code: string) => ({ Control: 'ControlLeft', Shift: 'ShiftLeft', Alt: 'AltLeft' })[code] ?? code;
function start(id: string) {
  const prompt = AUDIT_PROMPTS.find(prompt => prompt.id === id)!;
  return roundReducer(createRound({ prompts: [prompt] }), { type: 'start' });
}
function tap(state: RoundState, codes: string[]) {
  for (const code of codes) state = roundReducer(state, { type: 'keyDown', code: physicalCode(code) });
  for (const code of codes) state = roundReducer(state, { type: 'keyUp', code: physicalCode(code) });
  return state;
}

it('opens formula editing and confirms the unchanged formula only after Enter', () => {
  let state = tap(start('edit-formula'), ['F2']);
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  expect(state.prompt.sheet.frames?.[0].appearance?.editing).toBe(true);
  expect(state.prompt.sheet.frames?.[0].formula).toBe('=B2-B3');
  state = tap(state, ['Enter']);
  expect(state.phase).toBe('success');
  expect(state.completions).toBe(1);
  expect(state.prompt.sheet.appearance?.after.editing).toBe(false);
});

it('excludes filtered records when selecting visible cells', () => {
  let state = tap(start('select-visible-cells'), ['AltLeft', 'Semicolon']);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.appearance?.after.hiddenRows).toEqual([1]);
  expect(state.prompt.sheet.appearance?.after.selectedCells).toEqual([
    { row: 0, column: 0 }, { row: 0, column: 1 },
    { row: 2, column: 0 }, { row: 2, column: 1 },
    { row: 3, column: 0 }, { row: 3, column: 1 },
  ]);
});

it('selects constants through Go To Special without selecting formula results', () => {
  let state = start('select-constants');
  for (const codes of [['F5'], ['AltLeft', 'KeyS'], ['KeyO']]) state = tap(state, codes);
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  expect(state.prompt.dialog?.selectedOption).toBe('Constants');
  state = tap(state, ['Enter']);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.appearance?.after.selectedCells).toEqual([
    { row: 0, column: 0 }, { row: 0, column: 1 },
    { row: 1, column: 0 }, { row: 1, column: 1 },
    { row: 3, column: 0 },
  ]);
});

it('selects formula cells through Go To Special and leaves input values untouched', () => {
  let state = start('select-formulas');
  for (const codes of [['F5'], ['AltLeft', 'KeyS'], ['KeyF'], ['Enter']]) state = tap(state, codes);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.appearance?.after.selectedCells).toEqual([
    { row: 2, column: 0 }, { row: 2, column: 1 }, { row: 3, column: 1 },
  ]);
  expect(state.prompt.sheet.rows[0].before).toBe('1,250');
});

it('reveals formulas while preserving literal inputs', () => {
  const state = tap(start('show-formulas'), ['ControlLeft', 'Backquote']);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.afterRows?.[2].after).toBe('=B2-B3');
  expect(state.prompt.sheet.afterRows?.[3].extraCells?.[0].after).toBe('=C2/B2-1');
  expect(state.prompt.sheet.afterRows?.[0].after).toBe('1,250');
});

it('removes trace arrows without changing any model data', () => {
  let state = start('remove-trace-arrows');
  for (const code of ['AltLeft', 'KeyM', 'KeyA', 'KeyA']) state = tap(state, [code]);
  expect(state.phase).toBe('success');
  expect(state.prompt.sheet.appearance?.before.traceRows).toEqual([0, 1]);
  expect(state.prompt.sheet.appearance?.after.traceRows).toEqual([]);
  expect(state.prompt.sheet.appearance?.after.trace).toBeUndefined();
  expect(state.prompt.sheet.rows.every(row => row.before === row.after)).toBe(true);
  expect(state.completions).toBe(1);
});
