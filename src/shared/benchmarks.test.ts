import { expect, it } from 'vitest';
import { benchmarkExposures, benchmarkPlacement, benchmarkQuantile, type BenchmarkMetric } from './benchmarks';
import type { PromptSummary } from '../game/types';

it('counts recovery, timeout and partial-final exposure once in each parent category', () => {
  const item = (entryId: string, status: PromptSummary['status'], workMs: number): PromptSummary => ({ entryId, status, workMs, remainingMs: 0, errors: status === 'recovered' ? 1 : 0, points: 0, streakBonus: 0, runBonus: 0 });
  const exposure = benchmarkExposures([item('xlookup-rate', 'clean', 10000), item('min-margin', 'recovered', 20000), item('min-margin', 'timeout', 10000), item('xlookup-rate', 'unfinished', 5000), item('jump-data-edge', 'clean', 1000)]);
  expect(exposure.formula).toEqual({ clean: 1, workMs: 45000 });
  expect(exposure['formula:xlookup-rate']).toEqual({ clean: 1, workMs: 15000 });
});

it('places tied results together and derives quintiles from the observed binned population', () => {
  const metric: BenchmarkMetric = { id: 'formula', label: 'Formulas', step: 1, unit: 'clean/min', count: 100, bins: [...Array(5).fill(20), ...Array(59).fill(0)] };
  expect(benchmarkPlacement(metric, 1.5)).toBe(30);
  expect(benchmarkQuantile(metric, .2)).toBe(1);
  expect(benchmarkQuantile(metric, .8)).toBe(4);
  expect(benchmarkPlacement(metric, 20)).toBe(100);
  const tied = { ...metric, bins: [100, ...Array(63).fill(0)] };
  expect(benchmarkPlacement(tied, 0)).toBe(50);
});
