import { GAME_PROMPTS } from '../game/content';
import type { GamePrompt, PromptSummary } from '../game/types';
import { RESULTS_COHORT } from './results-contract';

export const BENCHMARK_MIN_SAMPLES = 100;
export const BENCHMARK_BINS = 64;
export const BENCHMARK_WINDOW_MS = 30 * 86400000;
export const BENCHMARK_MAX_ROUNDS = 31 * 1024;
export const BENCHMARK_MAX_AGE_MS = 24 * 3600000;
export interface CategoryExposure { clean: number; workMs: number }
export interface BenchmarkMetric { id: string; label: string; step: number; unit: 'points' | 'clean/min'; bins: number[]; count: number }
export interface BenchmarkSnapshot { cohort: string; updatedAt: number; windowStart: number; metrics: BenchmarkMetric[] }
export const benchmarkLeaf = (prompt: GamePrompt) => prompt.kind === 'formula' ? `formula:${prompt.family ?? prompt.id}` : `shortcut:${prompt.family ?? prompt.theme?.id ?? prompt.id}`;
const catalogue = new Map(GAME_PROMPTS.map(prompt => [prompt.id, prompt]));
const groupLabels: Record<string, string> = { formatting: 'Formatting', structure: 'Sheet structure', navigation: 'Navigation & references', pasting: 'Copying & pasting', formulas: 'Formula shortcuts' };
export const benchmarkTaxonomy = [...new Map(GAME_PROMPTS.map(prompt => {
  const leaf = benchmarkLeaf(prompt);
  return [leaf, { leaf, parent: prompt.kind === 'formula' ? 'formula' : 'shortcut', group: prompt.kind !== 'formula' && prompt.theme ? `group:${prompt.theme.id}` : null,
    label: prompt.kind === 'formula' ? (prompt.id.startsWith('xlookup') ? 'XLOOKUP · Lookups' : prompt.id.split('-')[0].toUpperCase()) : (prompt.family ?? prompt.id).replaceAll('-', ' ') }];
})).values()];
export const benchmarkDefinitions = [
  { id: 'score', label: 'Overall score', step: 200000, unit: 'points' as const },
  { id: 'formula', label: 'Formulas', step: 1, unit: 'clean/min' as const },
  { id: 'shortcut', label: 'Shortcuts', step: 1, unit: 'clean/min' as const },
  ...Object.entries(groupLabels).map(([id, label]) => ({ id: `group:${id}`, label, step: 1, unit: 'clean/min' as const })),
  ...benchmarkTaxonomy.map(item => ({ id: item.leaf, label: item.label, step: 1, unit: 'clean/min' as const })),
];
export function benchmarkExposures(prompts: PromptSummary[]) {
  const result: Record<string, CategoryExposure> = {};
  for (const item of prompts) {
    const prompt = catalogue.get(item.entryId);
    if (!prompt) continue;
    const leaf = benchmarkLeaf(prompt);
    const category = benchmarkTaxonomy.find(item => item.leaf === leaf)!;
    for (const id of [leaf, category.parent, category.group].filter((id): id is string => id !== null)) {
      const value = result[id] ??= { clean: 0, workMs: 0 };
      value.workMs += item.workMs;
      value.clean += item.status === 'clean' ? 1 : 0;
    }
  }
  return result;
}
export function benchmarkPlacement(metric: BenchmarkMetric, value: number) {
  const bucket = Math.max(0, Math.min(BENCHMARK_BINS - 1, Math.floor(value / metric.step)));
  const below = metric.bins.slice(0, bucket).reduce((sum, count) => sum + count, 0);
  return Math.round(100 * (below + metric.bins[bucket] / 2) / metric.count);
}
export function benchmarkQuantile(metric: BenchmarkMetric, fraction: number) {
  const target = metric.count * fraction;
  let before = 0;
  for (const [bucket, count] of metric.bins.entries()) {
    if (count && before + count >= target) return (bucket + Math.max(0, Math.min(1, (target - before) / count))) * metric.step;
    before += count;
  }
  return metric.step * BENCHMARK_BINS;
}
export function validBenchmarkSnapshot(value: BenchmarkSnapshot): value is BenchmarkSnapshot {
  return Boolean(value && value.cohort === RESULTS_COHORT && Number.isFinite(value.updatedAt) && Number.isFinite(value.windowStart) &&
    Array.isArray(value.metrics) && value.metrics.length === benchmarkDefinitions.length && benchmarkDefinitions.every(definition => {
      const metric = value.metrics.find(metric => metric.id === definition.id);
      return metric && metric.step === definition.step && metric.unit === definition.unit && metric.label === definition.label &&
        Number.isSafeInteger(metric.count) && metric.count >= 0 && metric.count <= BENCHMARK_MAX_ROUNDS && Array.isArray(metric.bins) && metric.bins.length === BENCHMARK_BINS &&
        metric.bins.every(count => Number.isSafeInteger(count) && count >= 0) && metric.bins.reduce((sum, count) => sum + count, 0) === metric.count;
    }));
}
