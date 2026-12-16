import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import { GAME_PROMPTS } from './content';
import type { GamePrompt, RoundState, RunTheme } from './types';

const theme: RunTheme = { id: 'model', label: 'Model builders', callout: 'MODEL BUILDER!' };
function prompt(id: string, themed = true): GamePrompt {
  return {
    id, kind: 'chord', title: id, instruction: 'Hold Ctrl + A.',
    keys: [{ code: 'Control', label: 'Ctrl' }, { code: 'KeyA', label: 'A' }],
    basePoints: 10_000, deadlineMs: 5_000, ...(themed ? { theme } : {}),
    sheet: { heading: 'Model', formula: '', selection: [0], rows: [{ label: 'Value', before: '1', after: '1.00' }] },
    callout: 'APPLIED!',
  };
}
const entries = (count = 16) => Array.from({ length: count }, (_, index) => prompt(`entry-${index}`));
function start(prompts = entries(), random = () => 0, themedRunChance = 1, durationMs = 90_000) {
  return roundReducer(createRound({ prompts, random, rewardRandom: () => 0, themedRunChance, durationMs }), { type: 'start' });
}
function tick(state: RoundState, elapsedMs: number) { return roundReducer(state, { type: 'tick', elapsedMs }); }
function complete(state: RoundState) {
  state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
  state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
  for (const code of [...state.heldCodes]) state = roundReducer(state, { type: 'keyUp', code });
  return state;
}
function next(state: RoundState) { return tick(complete(state), 1100); }
function advance(state: RoundState, count: number) {
  for (let index = 0; index < count; index++) state = next(state);
  return state;
}
function finishRun(state: RoundState) { return complete(advance(state, 4)); }

describe('five-challenge themed rings', () => {
  it('starts only after five ordinary prompts and awards the combined unmultiplied bases once', () => {
    let state = start();
    state = advance(state, 4);
    expect(state.themedRun).toBeNull();
    state = next(state);
    expect(state.themedRun?.entryIds).toHaveLength(5);
    expect(new Set(state.themedRun!.entryIds).size).toBe(5);
    for (let index = 0; index < 4; index++) {
      state = complete(state);
      expect(state.themedRun?.completed).toBe(index + 1);
      expect(state.lastRunAward).toBe(0);
      state = tick(state, 1100);
    }
    state = complete(state);
    expect(state.themedRun?.completed).toBe(5);
    expect(state.score).toBe(300_000);
    expect(state.lastAward).toBe(20_000);
    expect(state.lastRunAward).toBe(50_000);
    expect(state.cleanRuns).toBe(1);
    expect(state.milestones).toEqual([
      { id: '10-run', kind: 'run', text: theme.callout, bonus: 50_000 },
    ]);
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA', repeat: true });
    expect(state.score).toBe(300_000);
    expect(state.cleanRuns).toBe(1);
    expect(tick(state, 1100).themedRun).toBeNull();
  });

  it('credits a simultaneous ring and progressive reward exactly once', () => {
    let randomValue = .99;
    let state = start(entries(24), () => randomValue, .5);
    state = advance(state, 9);
    expect(state.themedRun).toBeNull();
    randomValue = 0;
    state = next(state);
    expect(state.themedRun?.entryIds).toHaveLength(5);
    state = finishRun(state);
    expect(state.completions).toBe(15);
    expect(state.lastStreakAward).toBe(100_000);
    expect(state.lastRunAward).toBe(50_000);
    expect(state.score).toBe(500_000);
    expect(state.milestones.map(item => [item.kind, item.bonus])).toEqual([['streak', 100_000], ['run', 50_000]]);
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA', repeat: true });
    expect(state.score).toBe(500_000);
    expect(state.awards).toHaveLength(3);
  });

  it('collapses a partially filled ring on a miss while preserving accepted input, points and prompt recovery', () => {
    let state = advance(start(), 7);
    expect(state.themedRun?.completed).toBe(2);
    const score = state.score;
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
    state = roundReducer(state, { type: 'keyDown', code: 'KeyX' });
    expect(state.acceptedKeys).toEqual(['Control']);
    expect(state.themedRun).toBeNull();
    expect(state.score).toBe(score);
    expect(state.streak).toBe(0);
    state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
    expect(state.phase).toBe('success');
    expect(state.lastAward).toBe(20_000);
    expect(state.lastRunAward).toBe(0);
    expect(state.cleanRuns).toBe(0);
    expect(state.streak).toBe(0);
    for (const code of [...state.heldCodes]) state = roundReducer(state, { type: 'keyUp', code });
    state = next(tick(state, 1100));
    expect(state.themedRun).toBeNull();
    expect(state.streak).toBe(1);
  });

  it('collapses a partially filled ring on timeout without a bonus or any lost earned points', () => {
    let state = advance(start(), 7);
    const score = state.score;
    state = tick(state, 5000);
    expect(state.timeouts).toBe(1);
    expect(state.themedRun).toBeNull();
    expect(state.streak).toBe(0);
    expect(state.score).toBe(score);
    expect(state.lastRunAward).toBe(0);
    expect(complete(state).cleanRuns).toBe(0);
  });

  it('keeps ring progress through brief focus loss but collapses it on a hidden timeout', () => {
    let state = tick(advance(start(), 7), 700);
    const run = state.themedRun;
    state = roundReducer(state, { type: 'blur' });
    state = tick(state, 1000);
    expect(state.promptRemainingMs).toBe(3300);
    expect(state.themedRun).toEqual(run);
    state = tick(state, 3300);
    expect(state.themedRun).toBeNull();
    expect(state.timeouts).toBe(1);
  });

  it('requires five distinct remaining entries of one theme, and never weakens a ring to two or three', () => {
    const mixed = entries(16).map((entry, index) => ({ ...entry, theme: { ...theme, id: `theme-${Math.floor(index / 4)}` } }));
    expect(advance(start(mixed), 5).themedRun).toBeNull();
    expect(advance(start(entries(9)), 5).themedRun).toBeNull();
    expect(advance(start(entries(10)), 5).themedRun?.entryIds).toHaveLength(5);
    const eligible = entries(16).map((entry, index) => ({ ...entry, theme: { ...theme, id: index < 8 ? 'formatting' : 'navigation' } }));
    const state = advance(start(eligible), 5);
    expect(state.themedRun).not.toBeNull();
    expect(new Set(state.themedRun!.entryIds.map(id => eligible.find(entry => entry.id === id)!.theme.id))).toEqual(new Set([state.themedRun!.theme.id]));
  });

  it('has at least five catalogue entries in each coherent production theme', () => {
    const themes = new Map<string, string[]>();
    for (const entry of GAME_PROMPTS) {
      expect(entry.theme).toBeDefined();
      const id = entry.theme!.id;
      themes.set(id, [...(themes.get(id) ?? []), entry.id]);
    }
    expect([...themes.keys()].sort()).toEqual(['formatting', 'formulas', 'navigation', 'pasting', 'structure']);
    for (const ids of themes.values()) expect(new Set(ids).size).toBeGreaterThanOrEqual(5);
    for (const entry of GAME_PROMPTS.filter(entry => entry.kind === 'formula' || entry.family === 'autosum')) expect(entry.theme?.id).toBe('formulas');
  });

  it('keeps five ordinary prompts between runs across refills and respects the 25 percent chance', () => {
    let state = tick(finishRun(advance(start(entries(20)), 5)), 1100);
    expect(state.themedRun).toBeNull();
    expect(advance(state, 4).themedRun).toBeNull();
    state = advance(state, 5);
    expect(state.themedRun?.entryIds).toHaveLength(5);
    const productionChance = (random: () => number) => advance(roundReducer(createRound({ prompts: entries(), random }), { type: 'start' }), 5);
    expect(productionChance(() => 0.249).themedRun?.entryIds).toHaveLength(5);
    expect(productionChance(() => 0.25).themedRun).toBeNull();
    expect(advance(start(entries(), () => 0, 0), 5).themedRun).toBeNull();
  });

  it('keeps exact bag weight and no immediate repeats even when a ring is abandoned', () => {
    const catalogue = entries(20);
    let state = start(catalogue, () => .1, 1, 300_000);
    const seen: string[] = [];
    let abandoned = 0;
    for (let index = 0; index < 80; index++) {
      seen.push(state.prompt.id);
      if (state.themedRun?.completed === 2) {
        state = roundReducer(state, { type: 'keyDown', code: 'KeyX' });
        state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
        abandoned++;
      }
      state = next(state);
    }
    expect(abandoned).toBeGreaterThan(0);
    for (let index = 0; index < 80; index += 20) expect(new Set(seen.slice(index, index + 20)).size).toBe(20);
    expect(seen.every((id, index) => index === 0 || id !== seen[index - 1])).toBe(true);
  });

  it('gives no unfinished ring bonus at zero, but retains a full bonus earned before the final success hold', () => {
    let state = advance(start(entries(), () => 0, 1, 10_000), 9);
    expect(state.themedRun?.completed).toBe(4);
    const score = state.score;
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
    state = tick(state, 100);
    expect(state.phase).toBe('results');
    expect(state.score).toBe(score);
    expect(state.awards.filter(award => award.kind === 'run')).toEqual([]);
    state = finishRun(advance(start(entries(), () => 0, 1, 10_000), 5));
    expect(state.lastRunAward).toBe(50_000);
    state = tick(state, 100);
    expect(state.phase).toBe('results');
    expect(state.score).toBe(300_000);
    expect(state.cleanRuns).toBe(1);
  });

  it('retains individual earned ring and streak awards through prompt changes and clears them on a new round', () => {
    let state = advance(start(entries(40)), 20);
    expect(state.awards.filter(award => award.kind === 'run').map(award => award.bonus)).toEqual([50_000, 50_000]);
    expect(state.awards.filter(award => award.kind === 'streak').map(award => award.bonus)).toEqual([50_000, 100_000]);
    expect(new Set(state.awards.map(award => award.id)).size).toBe(state.awards.length);
    const awards = state.awards;
    const score = state.score;
    state = tick(state, 90_000);
    expect(state.awards).toEqual(awards);
    expect(state.score).toBe(score);
    state = roundReducer(state, { type: 'start' });
    expect(state.awards).toEqual([]);
    expect(state.score).toBe(0);
  });

  it('requires the retained fifteen target after a miss without counting recovery', () => {
    let state = advance(start([prompt('single', false)], () => 0, 0), 20);
    expect(state.score).toBe(550_000);
    state = roundReducer(state, { type: 'keyDown', code: 'KeyX' });
    state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
    state = advance(state, 15);
    expect(state.awards.filter(award => award.kind === 'streak')).toHaveLength(2);
    state = complete(state);
    expect(state.lastStreakAward).toBe(150_000);
    expect(state.awards.filter(award => award.kind === 'streak')).toHaveLength(3);
    expect(state.score).toBe(1_020_000);
    expect(state.bestStreak).toBe(20);
  });
});

it('selects harder scenarios only on the next prompt at 30/60 seconds without shortening the current allowance', () => {
  const entry = prompt('tiers', false);
  entry.variants = [1, 2, 3].map(difficulty => ({
    id: `tier-${difficulty}`, difficulty: difficulty as 1 | 2 | 3,
    keys: entry.keys, instruction: `Tier ${difficulty}`, sheet: entry.sheet, deadlineMs: 90_000,
  }));
  let state = start([entry]);
  state = tick(state, 30_000);
  expect(state.prompt.variantId).toBe('tier-1');
  expect(state.promptRemainingMs).toBe(60_000);
  state = next(state);
  expect(state.difficulty).toBe(2);
  expect(state.prompt.variantId).toBe('tier-2');
  state = next(tick(state, 30_000));
  expect(state.prompt.variantId).toBe('tier-3');
  expect(state.promptRemainingMs).toBe(90_000);
});

it('retains the best available scenario when no higher tier exists', () => {
  const entry = prompt('limited', false);
  entry.variants = [{ id: 'available', difficulty: 1, instruction: 'Available', keys: entry.keys, sheet: entry.sheet, deadlineMs: 90_000 }];
  const state = next(tick(start([entry]), 60_000));
  expect(state.difficulty).toBe(3);
  expect(state.prompt.variantId).toBe('available');
  expect(state.promptRemainingMs).toBe(90_000);
});
