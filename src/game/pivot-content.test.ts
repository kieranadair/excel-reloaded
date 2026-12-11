import { expect, it } from 'vitest';
import { PIVOT_PROMPTS } from './pivot-content';
import { createRound, roundReducer } from './round';
import type { RoundState } from './types';

function tap(state: RoundState, code: string): RoundState {
  return roundReducer(roundReducer(state, { type: 'keyDown', code }), { type: 'keyUp', code });
}

it('opens the PivotTable creation dialog before Enter creates one assisted summary', () => {
  let state = roundReducer(createRound({ prompts: PIVOT_PROMPTS }), { type: 'start' });
  for (const code of ['AltLeft', 'KeyN', 'KeyV', 'KeyT']) state = tap(state, code);
  expect(state.prompt.pivot?.sourceRange).toBe('SALES!$A$1:$C$5');
  expect(state.prompt.pivot?.destination).toBe('New Worksheet');
  expect(state.acceptedKeys).toHaveLength(state.prompt.pivot!.dialogAfterStep);
  expect(state.phase).toBe('playing');
  expect(state.score).toBe(0);
  expect(state.completions).toBe(0);
  state = tap(state, 'Enter');
  expect(state.phase).toBe('success');
  expect(state.completions).toBe(1);
  expect(state.streak).toBe(1);
  expect(state.errors).toBe(0);
  expect(state.prompt.sheet.afterRows!.map(row => [row.label, row.after])).toEqual([
    ['East', '2,500'], ['West', '2,000'], ['Grand Total', '4,500'],
  ]);
  const score = state.score;
  state = tap(state, 'Enter');
  state = roundReducer(state, { type: 'tick', elapsedMs: 900 });
  expect(state.completions).toBe(1);
  expect(state.streak).toBe(1);
  expect(state.score).toBe(score);
  expect(state.successRemainingMs).toBe(200);
});
