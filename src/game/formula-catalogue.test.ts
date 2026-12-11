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
describe('prepared formula entry', () => {
  it('reveals the prepared lookup only after its last function letter, then waits for Enter', () => {
    let state = text(start('xlookup-rate'), '=xlooku');
    const frame = () => state.prompt.sheet.frames!.filter(frame => frame.afterStep <= state.acceptedKeys.length).at(-1)!;
    expect(frame().formula).toBe('=XLOOKU');
    state = text(state, 'p');
    expect(frame().formula).toBe('=XLOOKUP(B6,$B$2:$B$5,$C$2:$C$5)');
    expect(frame().selection).toEqual([0, 1, 2, 3]);
    expect(frame().appearance?.referenceCells).toEqual([{ row: 4, column: 0 }]);
    expect(state.phase).toBe('playing');
    expect(state.score).toBe(0);
    state = tap(state, 'Enter');
    expect(state.phase).toBe('success');
    expect(state.errors).toBe(0);
  });
});

for (const [id, prefix, expected, result] of [
  ['iferror-margin', '=iferror', '=IFERROR(B3/B2,0)', '0%'],
  ['sumifs-income', '=sumifs', '=SUMIFS(D2:D5,B2:B5,"Debt",C2:C5,"North")', '200'],
  ['countifs-investments', '=countifs', '=COUNTIFS(B2:B5,"Debt",C2:C5,"North")', '2'],
  ['sumproduct-revenue', '=sumproduct', '=SUMPRODUCT(B2:B4,C2:C4)', '3,800'],
  ['aggregate-revenue', '=aggregate', '=AGGREGATE(9,6,B2:B5)', '2,500'],
  ['xnpv-cashflows', '=xnpv', '=XNPV(10%,B2:B4,C2:C4)', '0.00'],
  ['xirr-cashflows', '=xirr', '=XIRR(B2:B4,C2:C4)', '10.00%'],
  ['eomonth-reporting', '=eomonth', '=EOMONTH(B2,B3)', '28 Feb 2026'],
  ['if-coverage', '=if', '=IF(B2>=B3,"COVERED","SHORTFALL")', 'COVERED'],
  ['average-margin', '=average', '=AVERAGE(B2:B5)'],
  ['min-margin', '=min', '=MIN(B2:B5)'],
  ['max-margin', '=max', '=MAX(B2:B5)'],
  ['sumif-debt', '=sumif', '=SUMIF(B2:B4,"Debt",C2:C4)'],
  ['countif-negative', '=countif', '=COUNTIF(B2:B5,"<0")'],
]) it(`confirms prepared ${id} without requiring argument keystrokes`, () => {
  let state = text(start(id), prefix);
  expect(state.prompt.sheet.frames!.filter(frame => frame.afterStep <= state.acceptedKeys.length).at(-1)!.formula).toBe(expected);
  expect(state.score).toBe(0);
  state = tap(state, 'Enter');
  expect(state.phase).toBe('success');
  expect(state.errors).toBe(0);
  expect(state.completions).toBe(1);
  if (result !== undefined) {
    const destination = state.prompt.sheet.rows.at(-1)!;
    expect(destination.extraCells?.at(-1)?.after ?? destination.after).toBe(result);
  }
});

it('keeps word progress after a mistake and pause, ignores repeats, and gives no unfinished award', () => {
  let state = text(start('xlookup-rate'), '=xlo');
  state = roundReducer(state, { type: 'keyDown', code: 'KeyO', key: 'o', repeat: true });
  expect(state.acceptedKeys).toHaveLength(4);
  state = text(state, 'z');
  expect(state.errors).toBe(1);
  expect(state.acceptedKeys).toHaveLength(4);
  state = roundReducer(state, { type: 'pause' });
  state = roundReducer(state, { type: 'tick', elapsedMs: 20_000 });
  state = roundReducer(state, { type: 'resume' });
  state = roundReducer(state, { type: 'tick', elapsedMs: 3_000 });
  state = text(state, 'okup');
  expect(state.score).toBe(0);
  state = tap(state, 'Enter');
  expect(state.phase).toBe('success');
  expect(state.streak).toBe(0);

  const prompt = FORMULA_PROMPTS.find(prompt => prompt.id === 'min-margin')!;
  let expiring = roundReducer(createRound({ prompts: [prompt], durationMs: 1_000 }), { type: 'start' });
  expiring = text(expiring, '=min');
  expiring = roundReducer(expiring, { type: 'tick', elapsedMs: 1_000 });
  expiring = tap(expiring, 'Enter');
  expect(expiring.phase).toBe('results');
  expect(expiring.score).toBe(0);
});
