import { advanceStreakReward, type StreakRewardProgress } from '../src/game/streak-reward';
import { benchmarkLeaf } from '../src/shared/benchmarks';
import { GAME_PROMPTS } from '../src/game/content';
import { CONTENT_VERSION, SCORING_VERSION, SUCCESS_HOLD_MS } from '../src/game/round-config';
import { RESULTS_DURATION_MS, type RoundSubmission } from '../src/shared/results-contract';
import type { GamePrompt } from '../src/game/types';

const catalogue = new Map(GAME_PROMPTS.map(prompt => [prompt.id, prompt]));
export interface CategorySummary { clean: number; workMs: number }
export interface ValidatedRound {
  score: number; completions: number; cleanCompletions: number; errors: number;
  timeouts: number; bestStreak: number; categories: Record<string, CategorySummary>;
}

function requireValid(condition: unknown): asserts condition {
  if (!condition) throw new Error('Invalid round summary');
}

function scenario(prompt: GamePrompt, variantId: unknown) {
  if (!prompt.variants?.length) { requireValid(variantId === undefined); return prompt; }
  const variant = prompt.variants.find(variant => variant.id === variantId);
  requireValid(variant);
  return { ...prompt, deadlineMs: variant.deadlineMs ?? prompt.deadlineMs };
}

export function validateRound(value: unknown): ValidatedRound {
  requireValid(value && typeof value === 'object');
  const round = value as RoundSubmission;
  requireValid(round.mode === 'solo' && round.durationMs === RESULTS_DURATION_MS && round.contentVersion === CONTENT_VERSION && round.scoringVersion === SCORING_VERSION);
  requireValid(Array.isArray(round.prompts) && round.prompts.length > 0 && round.prompts.length <= 100);
  requireValid(Number.isFinite(round.successHoldMs) && round.successHoldMs >= 0);
  const totals: ValidatedRound = { score: 0, completions: 0, cleanCompletions: 0, errors: 0, timeouts: 0, bestStreak: 0, categories: {} };
  let streak = 0;
  let streakReward: StreakRewardProgress = { tier: 0, progress: 0 };
  let workMs = 0;
  let previousRunEnd = -1;
  for (const [index, item] of round.prompts.entries()) {
    requireValid(item && typeof item === 'object');
    const entry = catalogue.get(item.entryId);
    requireValid(entry);
    const prompt = scenario(entry, item.variantId);
    requireValid(['clean', 'recovered', 'timeout', 'unfinished'].includes(item.status));
    requireValid(Number.isFinite(item.remainingMs) && item.remainingMs >= 0 && item.remainingMs <= prompt.deadlineMs && Math.abs(item.workMs + item.remainingMs - prompt.deadlineMs) < 0.001);
    requireValid(Number.isFinite(item.workMs) && item.workMs >= 0 && item.workMs <= prompt.deadlineMs);
    requireValid(Number.isSafeInteger(item.errors) && item.errors >= 0 && item.errors <= 500);
    requireValid([item.points, item.streakBonus, item.runBonus].every(number => Number.isSafeInteger(number) && number >= 0));
    const category = benchmarkLeaf(entry);
    const exposure = totals.categories[category] ??= { clean: 0, workMs: 0 };
    exposure.workMs += item.workMs;
    workMs += item.workMs;
    totals.errors += item.errors;
    if (item.errors > 0) streak = 0;
    if (item.status === 'unfinished' || item.status === 'timeout') {
      requireValid(item.points === 0 && item.streakBonus === 0 && item.runBonus === 0);
      if (item.status === 'unfinished') requireValid(index === round.prompts.length - 1);
      else { requireValid(item.workMs === prompt.deadlineMs); totals.timeouts++; }
      streak = 0;
      streakReward = { ...streakReward, progress: 0 };
      continue;
    }
    requireValid(item.workMs < prompt.deadlineMs && ((item.status === 'clean') === (item.errors === 0)));
    const points = Math.round(prompt.basePoints * (1 + item.remainingMs / prompt.deadlineMs));
    requireValid(item.points === points);
    totals.completions++;
    if (item.status === 'clean') { streak++; totals.cleanCompletions++; exposure.clean++; }
    else streak = 0;
    totals.bestStreak = Math.max(totals.bestStreak, streak);
    const reward = advanceStreakReward(streakReward, item.status === 'clean');
    requireValid(item.streakBonus === (reward.award?.bonus ?? 0));
    streakReward = reward.next;
    if (item.runBonus) {
      const group = round.prompts.slice(index - 4, index + 1);
      requireValid(index >= 4 && index - 4 > previousRunEnd && group.length === 5 && group.every(item => item.status === 'clean'));
      requireValid(new Set(group.map(item => item.entryId)).size === 5 && entry.theme);
      const runEntries = group.map(item => catalogue.get(item.entryId)!);
      requireValid(runEntries.every(candidate => candidate?.theme?.id === entry.theme!.id));
      requireValid(item.runBonus === runEntries.reduce((total, candidate) => total + candidate.basePoints, 0));
      previousRunEnd = index;
    }
    totals.score += points + item.streakBonus + item.runBonus;
  }
  requireValid(Math.abs(workMs + round.successHoldMs - RESULTS_DURATION_MS) < 1);
  const finalStatus = round.prompts.at(-1)!.status;
  const completeHolds = finalStatus === 'clean' || finalStatus === 'recovered' ? totals.completions - 1 : totals.completions;
  requireValid(round.successHoldMs >= completeHolds * SUCCESS_HOLD_MS && round.successHoldMs <= totals.completions * SUCCESS_HOLD_MS + 0.001);
  for (const key of ['score', 'completions', 'cleanCompletions', 'errors', 'timeouts', 'bestStreak'] as const) requireValid(round[key] === totals[key]);
  requireValid(totals.errors <= 2000);
  return totals;
}
