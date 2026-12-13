import { expect, it } from 'vitest';
import { createRound, roundReducer } from '../game/round';
import { emptySoloHistory, recordSoloResult } from '../game/solo-history';
import { loadSoloHistory, saveSoloHistory } from './solo-history-storage';

it('keeps incompatible durations and scoring versions separate through a storage round trip', () => {
  const finish = (durationMs: number) => roundReducer(roundReducer(createRound({ durationMs }), { type: 'start' }), { type: 'tick', elapsedMs: durationMs });
  let history = recordSoloResult(emptySoloHistory(), finish(500), 'first', 1000);
  history = recordSoloResult(history, finish(1000), 'second', 2000);
  history = recordSoloResult(history, { ...finish(500), scoringVersion: 'older-v1' }, 'third', 3000);
  let saved = '';
  const storage = { getItem: () => saved, setItem: (_key: string, value: string) => { saved = value; } };
  expect(saveSoloHistory(history, storage)).toBe(true);
  const restored = loadSoloHistory(storage);
  expect(restored.recent.map(result => result.id)).toEqual(['third', 'second', 'first']);
  expect(Object.keys(restored.bests)).toHaveLength(3);
  expect(restored).toEqual(history);
  const corrupt = JSON.parse(saved);
  corrupt.recent[0].completedAt = Number.MAX_SAFE_INTEGER;
  saved = JSON.stringify(corrupt);
  expect(loadSoloHistory(storage).recent.map(result => result.id)).toEqual(['second', 'first']);
});

it('tolerates corrupt, oversized or inaccessible storage without blocking local play', () => {
  for (const data of ['broken json', '{"schemaVersion":99}', 'x'.repeat(131073)]) {
    expect(loadSoloHistory({ getItem: () => data, setItem() {} })).toEqual(emptySoloHistory());
  }
  const blocked = { getItem(): string { throw new Error('Blocked'); }, setItem() { throw new Error('Quota'); } };
  expect(loadSoloHistory(blocked)).toEqual(emptySoloHistory());
  expect(saveSoloHistory(emptySoloHistory(), blocked)).toBe(false);
});
