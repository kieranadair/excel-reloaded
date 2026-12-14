import { CONTENT_VERSION, SCORING_VERSION } from '../game/round-config';
import type { PromptSummary, RoundState } from '../game/types';

export const RESULTS_DURATION_MS = 90_000;
export const RESULTS_COHORT = `${SCORING_VERSION}:${CONTENT_VERSION}:${RESULTS_DURATION_MS}`;
export const RESULTS_BODY_LIMIT = 32_768;

export interface RoundSubmission {
  mode: 'solo';
  durationMs: number;
  scoringVersion: string;
  contentVersion: string;
  score: number;
  completions: number;
  cleanCompletions: number;
  errors: number;
  timeouts: number;
  bestStreak: number;
  successHoldMs: number;
  prompts: PromptSummary[];
}

export interface BoardEntry {
  id: string;
  score: number;
  acceptedAt: number;
  initials: string | null;
  country: string | null;
}

export interface AcceptedResult {
  id: string;
  score: number;
  qualified: boolean;
  editCapability?: string;
}

export function roundSubmission(round: RoundState): RoundSubmission {
  return { mode: 'solo', durationMs: round.options.durationMs ?? RESULTS_DURATION_MS,
    scoringVersion: round.scoringVersion, contentVersion: CONTENT_VERSION,
    score: round.score, completions: round.completions, cleanCompletions: round.cleanCompletions,
    errors: round.errors, timeouts: round.timeouts, bestStreak: round.bestStreak,
    successHoldMs: round.successHoldMs, prompts: round.promptSummaries };
}

export interface LeaderboardSnapshot { entries: BoardEntry[]; updatedAt: number }
