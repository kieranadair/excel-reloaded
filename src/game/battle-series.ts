import type { BattleSide } from './battle';

export const seriesFormats = [1, 3, 5] as const;
export type SeriesFormat = typeof seriesFormats[number];
export interface BattleSeries {
  bestOf: SeriesFormat;
  score: [number, number];
  winner: BattleSide | null;
  battleId: number;
  settled: boolean;
}
export const seriesLabel = (bestOf: SeriesFormat) => bestOf === 1 ? 'SINGLE BATTLE' : `BEST OF ${bestOf}`;
export function createBattleSeries(bestOf: SeriesFormat = 3): BattleSeries {
  return { bestOf, score: [0, 0], winner: null, battleId: 0, settled: false };
}
export function finishSeriesBattle(series: BattleSeries, winner: BattleSide | null): BattleSeries {
  if (series.settled) return series;
  const score: BattleSeries['score'] = [...series.score];
  if (winner !== null) score[winner]++;
  return { ...series, score, settled: true,
    winner: winner !== null && score[winner] > series.bestOf / 2 ? winner : null };
}
export function nextSeriesBattle(series: BattleSeries, bestOf = series.bestOf): BattleSeries {
  if (!series.settled) return series;
  return { ...(series.winner === null ? series : createBattleSeries(bestOf)), battleId: series.battleId + 1, settled: false };
}
