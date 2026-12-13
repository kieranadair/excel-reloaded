import { CONTENT_VERSION } from './round-config';
import type { RoundState } from './types';

export interface SoloResult {
  id: string;
  completedAt: number;
  scoringVersion: string;
  contentVersion: string;
  durationMs: number;
  score: number;
  completions: number;
  cleanCompletions: number;
  errors: number;
  timeouts: number;
  bestStreak: number;
}

export interface SoloHistory {
  schemaVersion: 1;
  recent: SoloResult[];
  bests: Record<string, SoloResult>;
}

export const SOLO_HISTORY_LIMIT = 20;
export const SOLO_COHORT_LIMIT = 8;
export const emptySoloHistory = (): SoloHistory => ({ schemaVersion: 1, recent: [], bests: {} });

export function soloCohort(result: Pick<SoloResult, 'scoringVersion' | 'contentVersion' | 'durationMs'>) {
  return `${result.scoringVersion}:${result.contentVersion}:${result.durationMs}`;
}

export function roundCohort(round: RoundState) {
  return soloCohort({ scoringVersion: round.scoringVersion, contentVersion: CONTENT_VERSION, durationMs: round.options.durationMs ?? 90_000 });
}

export function recordSoloResult(history: SoloHistory, round: RoundState, id: string, completedAt: number): SoloHistory {
  if (round.phase !== 'results' || !id || history.recent.some(result => result.id === id)) return history;
  const result: SoloResult = {
    id, completedAt, scoringVersion: round.scoringVersion, contentVersion: CONTENT_VERSION,
    durationMs: round.options.durationMs ?? 90_000, score: round.score,
    completions: round.completions, cleanCompletions: round.cleanCompletions,
    errors: round.errors, timeouts: round.timeouts, bestStreak: round.bestStreak,
  };
  const key = soloCohort(result);
  const previousBest = history.bests[key];
  const bests = { ...history.bests, [key]: !previousBest || result.score > previousBest.score ? result : previousBest };
  const retained = Object.entries(bests).sort(([a, first], [b, second]) =>
    a === key ? -1 : b === key ? 1 : second.completedAt - first.completedAt).slice(0, SOLO_COHORT_LIMIT);
  return { schemaVersion: 1, recent: [result, ...history.recent].slice(0, SOLO_HISTORY_LIMIT), bests: Object.fromEntries(retained) };
}

function validResult(value: unknown): value is SoloResult {
  if (!value || typeof value !== 'object') return false;
  const result = value as SoloResult;
  return typeof result.id === 'string' && result.id.length > 0 && result.id.length <= 100
    && [result.scoringVersion, result.contentVersion].every(version => typeof version === 'string' && /^[a-zA-Z0-9.-]{1,64}$/.test(version))
    && [result.completedAt, result.durationMs, result.score, result.completions, result.cleanCompletions, result.errors, result.timeouts, result.bestStreak].every(value => Number.isSafeInteger(value) && value >= 0)
    && result.completedAt <= 8_640_000_000_000_000
    && result.durationMs > 0 && result.cleanCompletions <= result.completions && result.bestStreak <= result.cleanCompletions;
}

export function parseSoloHistory(text: string | null): SoloHistory {
  if (!text || text.length > 131_072) return emptySoloHistory();
  try {
    const value = JSON.parse(text);
    if (value?.schemaVersion !== 1 || !Array.isArray(value.recent) || !value.bests || typeof value.bests !== 'object' || Array.isArray(value.bests)) return emptySoloHistory();
    const recent: SoloResult[] = value.recent.filter(validResult).slice(0, SOLO_HISTORY_LIMIT);
    const seen = new Set<string>();
    const uniqueRecent = recent.filter(result => {
      if (seen.has(result.id)) return false;
      seen.add(result.id);
      return true;
    });
    const bests = Object.fromEntries(Object.entries(value.bests).filter(([key, result]) => validResult(result) && key === soloCohort(result)).slice(0, SOLO_COHORT_LIMIT));
    return { schemaVersion: 1, recent: uniqueRecent, bests: bests as Record<string, SoloResult> };
  } catch {
    return emptySoloHistory();
  }
}
