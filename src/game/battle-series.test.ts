import { expect, it } from 'vitest';
import { createBattleSeries, finishSeriesBattle, nextSeriesBattle } from './battle-series';

it('needs two wins by default, ignores duplicate results, replays draws and resets only on a new series', () => {
  let series = createBattleSeries();
  expect(series.score).toEqual([0, 0]);
  expect(nextSeriesBattle(series)).toBe(series);
  series = finishSeriesBattle(series, 0);
  expect(series.score).toEqual([1, 0]);
  expect(finishSeriesBattle(series, 0)).toBe(series);
  series = nextSeriesBattle(series);
  series = finishSeriesBattle(series, null);
  expect(series.score).toEqual([1, 0]);
  expect(series.winner).toBeNull();
  series = finishSeriesBattle(nextSeriesBattle(series), 0);
  expect(series.score).toEqual([2, 0]);
  expect(series.winner).toBe(0);
  series = nextSeriesBattle(series);
  expect(series.score).toEqual([0, 0]);
  expect(series.bestOf).toBe(3);
  expect(series.battleId).toBe(3);
});

it('finishes single and best-of-five formats at one and three wins without counting series separately', () => {
  expect(finishSeriesBattle(createBattleSeries(1), 1)).toMatchObject({ score: [0, 1], winner: 1 });
  let series = createBattleSeries(5);
  for (const side of [0, 1, 0, 1] as const) series = nextSeriesBattle(finishSeriesBattle(series, side));
  expect(series).toMatchObject({ score: [2, 2], winner: null });
  series = finishSeriesBattle(series, 0);
  expect(series).toMatchObject({ score: [3, 2], winner: 0 });
});
