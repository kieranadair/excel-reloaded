import type { BattleSide } from './battle';

export interface BattleTally {
  score: [number, number];
  battleId: number;
  settled: boolean;
}
export function createBattleTally(): BattleTally {
  return { score: [0, 0], battleId: 0, settled: false };
}
export function finishTallyBattle(tally: BattleTally, winner: BattleSide | null): BattleTally {
  if (tally.settled) return tally;
  const score: BattleTally['score'] = [...tally.score];
  if (winner !== null) score[winner]++;
  return { ...tally, score, settled: true };
}
export function nextTallyBattle(tally: BattleTally): BattleTally {
  return tally.settled ? { ...tally, battleId: tally.battleId + 1, settled: false } : tally;
}
