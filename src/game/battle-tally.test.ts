import { expect, it } from 'vitest';
import { createBattleTally, finishTallyBattle, nextTallyBattle } from './battle-tally';

it('counts each win once and retains a running tally through draws and repeated rematches', () => {
  let tally = createBattleTally();
  expect(tally.score).toEqual([0, 0]);
  expect(nextTallyBattle(tally)).toBe(tally);
  for (const winner of [0, 0, null, 1, 0] as const) {
    tally = finishTallyBattle(tally, winner);
    expect(finishTallyBattle(tally, winner)).toBe(tally);
    tally = nextTallyBattle(tally);
  }
  expect(tally).toEqual({ score: [3, 1], battleId: 5, settled: false });
});
