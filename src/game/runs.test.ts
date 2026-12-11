import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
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
function start(prompts: GamePrompt[], random = () => 0, themedRunChance = 1, durationMs = 90_000) {
  return roundReducer(createRound({ prompts, random, themedRunChance, durationMs }), { type: 'start' });
}
function tick(state: RoundState, elapsedMs: number) { return roundReducer(state, { type: 'tick', elapsedMs }); }
function complete(state: RoundState) {
  state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
  state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
  for (const code of [...state.heldCodes]) state = roundReducer(state, { type: 'keyUp', code });
  return state;
}
function next(state: RoundState) { return tick(complete(state), 1100); }
function ordinaryFive(state: RoundState) {
  for (let index = 0; index < 5; index += 1) state = next(state);
  return state;
}

describe('difficulty and themed runs', () => {
  it('chooses harder scenarios at 30/60 seconds without changing an active task or shrinking its allowance', () => {
    const entry = prompt('tiers', false);
    entry.variants = [1, 2, 3].map(difficulty => ({
      id: `tier-${difficulty}`, difficulty: difficulty as 1 | 2 | 3,
      keys: entry.keys, instruction: `Tier ${difficulty}`, sheet: entry.sheet, deadlineMs: difficulty * 90_000,
    }));
    let state = start([entry]);
    expect(state.difficulty).toBe(1);
    state = tick(state, 28_900);
    expect(state.prompt.variantId).toBe('tier-1');
    state = next(state);
    expect(state.difficulty).toBe(2);
    expect(state.prompt.variantId).toBe('tier-2');
    expect(state.promptRemainingMs).toBe(180_000);
    state = next(tick(state, 28_900));
    expect(state.difficulty).toBe(3);
    expect(state.prompt.variantId).toBe('tier-3');
    expect(state.promptRemainingMs).toBe(270_000);
  });
  it('starts a two-entry run only after five ordinary prompts and awards unmultiplied combined bases', () => {
    let state = start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`)));
    for (let index = 0; index < 4; index += 1) {
      state = next(state);
      expect(state.themedRun).toBeNull();
    }
    state = next(state);
    expect(state.themedRun?.entryIds.length).toBe(2);
    expect(state.themedRun?.index).toBe(0);
    state = next(state);
    expect(state.themedRun?.index).toBe(1);
    state = complete(state);
    expect(state.score).toBe(220_000);
    expect(state.lastAward).toBe(40_000);
    expect(state.lastRunAward).toBe(20_000);
    expect(state.cleanRuns).toBe(1);
    expect(state.themedRun?.completed).toBe(state.themedRun?.entryIds.length);
    expect(state.milestones).toContainEqual({ id: '7-run', kind: 'run', text: 'MODEL BUILDER!', bonus: 20_000 });
    state = tick(state, 1100);
    expect(state.themedRun).toBeNull();
    expect(state.ordinaryPromptsSinceRun).toBe(0);
  });

  it('awards a three-entry run once while keeping prompt awards separate', () => {
    let state = ordinaryFive(start(Array.from({ length: 9 }, (_, index) => prompt(`entry-${index}`)), () => 0.75));
    expect(state.themedRun?.entryIds.length).toBe(3);
    state = next(next(state));
    state = complete(state);
    expect(state.score).toBe(270_000);
    expect(state.lastRunAward).toBe(30_000);
    expect(state.cleanRuns).toBe(1);
    const score = state.score;
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA', repeat: true });
    expect(state.score).toBe(score);
    state = roundReducer(state, { type: 'pause' });
    state = roundReducer(state, { type: 'resume' });
    state = tick(state, 3_000);
    expect(state.score).toBe(score);
    expect(state.cleanRuns).toBe(1);
  });

  it('forfeits only the run bonus after a wrong key while keeping earned points and prompt recovery', () => {
    let state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`))));
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
    state = roundReducer(state, { type: 'keyDown', code: 'KeyX' });
    expect(state.acceptedKeys).toEqual(['Control']);
    state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
    expect(state.phase).toBe('success');
    for (const code of [...state.heldCodes]) state = roundReducer(state, { type: 'keyUp', code });
    expect(state.themedRun?.flawless).toBe(false);
    expect(state.streak).toBe(0);
    state = complete(tick(state, 1100));
    expect(state.score).toBe(160_000);
    expect(state.lastRunAward).toBe(0);
    expect(state.cleanRuns).toBe(0);
    expect(state.streak).toBe(1);
    expect(state.milestones).toEqual([]);
  });
  it('continues a timed-out run without bonus and leaves earlier prompt points intact', () => {
    let state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`))));
    state = tick(state, 5000);
    expect(state.timeouts).toBe(1);
    expect(state.themedRun?.index).toBe(1);
    expect(state.themedRun?.flawless).toBe(false);
    state = complete(state);
    expect(state.score).toBe(140_000);
    expect(state.cleanRuns).toBe(0);
    expect(state.lastRunAward).toBe(0);
  });
  it('keeps completed prompt points but gives no unfinished-run bonus or partial prompt credit at zero', () => {
    let state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`)), () => 0, 1, 7000));
    state = next(state);
    expect(state.themedRun?.index).toBe(1);
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft' });
    state = tick(state, 400);
    state = roundReducer(state, { type: 'keyDown', code: 'KeyA' });
    expect(state.phase).toBe('results');
    expect(state.completions).toBe(6);
    expect(state.awards.filter(award => award.kind === 'run')).toEqual([]);
    expect(state.score).toBe(160_000);
    expect(state.lastRunAward).toBe(0);
    expect(state.cleanRuns).toBe(0);
  });
  it('preserves run progress through pause/countdown and freezes its current prompt allowance', () => {
    let state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`))));
    state = tick(state, 700);
    const run = state.themedRun;
    state = roundReducer(state, { type: 'pause' });
    state = tick(state, 10_000);
    expect(state.promptRemainingMs).toBe(4300);
    expect(state.themedRun).toEqual(run);
    state = roundReducer(state, { type: 'resume' });
    state = tick(state, 3000);
    expect(state.promptRemainingMs).toBe(4300);
    expect(state.themedRun).toEqual(run);
    state = next(state);
    expect(state.themedRun?.index).toBe(1);
  });

  it('leaves at least five ordinary prompts between runs even across a bag refill', () => {
    let state = ordinaryFive(start(Array.from({ length: 12 }, (_, index) => prompt(`entry-${index}`))));
    state = next(state);
    state = tick(complete(state), 1100);
    expect(state.themedRun).toBeNull();
    for (let index = 0; index < 4; index += 1) {
      state = next(state);
      expect(state.themedRun).toBeNull();
    }
    state = next(state);
    expect(state.themedRun?.index).toBe(0);
    expect(state.ordinaryPromptsSinceRun).toBe(0);
  });
  it('keeps a complete entry permutation per bag and never immediately repeats across refills', () => {
    const entries = Array.from({ length: 10 }, (_, index) => prompt(`entry-${index}`, index < 8));
    let state = start(entries, () => 0.75, 1, 300_000);
    const seen: string[] = [];
    for (let index = 0; index < 40; index += 1) {
      seen.push(state.prompt.id);
      state = next(state);
    }
    for (let index = 0; index < 40; index += 10) expect(new Set(seen.slice(index, index + 10)).size).toBe(10);
    expect(seen.every((id, index) => index === 0 || id !== seen[index - 1])).toBe(true);
  });
  it('does not force a run without two compatible unused entries or when chance is disabled', () => {
    const unrelated = Array.from({ length: 8 }, (_, index) => ({ ...prompt(`entry-${index}`), theme: { ...theme, id: `theme-${index}` } }));
    let state = ordinaryFive(start(unrelated));
    expect(state.themedRun).toBeNull();
    state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`)), () => 0, 0));
    expect(state.themedRun).toBeNull();
    expect(state.ordinaryPromptsSinceRun).toBe(5);
  });
  it('uses a default 25 percent eligibility chance without overriding compatible-entry requirements', () => {
    const entries = Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`));
    let state = roundReducer(createRound({ prompts: entries, random: () => 0.249 }), { type: 'start' });
    state = ordinaryFive(state);
    expect(state.themedRun?.entryIds.length).toBe(2);
    state = roundReducer(createRound({ prompts: entries, random: () => 0.25 }), { type: 'start' });
    state = ordinaryFive(state);
    expect(state.themedRun).toBeNull();
  });
  it('emits both milestone kinds when a flawless run ends on a streak threshold', () => {
    let draw = 0.99;
    let state = start(Array.from({ length: 12 }, (_, index) => prompt(`entry-${index}`)), () => draw, 0.25);
    for (let index = 0; index < 7; index += 1) state = next(state);
    expect(state.themedRun).toBeNull();
    draw = 0;
    state = next(state);
    expect(state.themedRun?.index).toBe(0);
    state = complete(next(state));
    expect(state.completions).toBe(10);
    expect(state.lastAward).toBe(60_000);
    expect(state.lastRunAward).toBe(20_000);
    expect(state.score).toBe(360_000);
    expect(state.awards).toEqual([
      { kind: 'streak', name: 'HOT STREAK!', count: 1, bonus: 0 },
      { kind: 'streak', name: 'MODEL MAYHEM!', count: 1, bonus: 0 },
      { kind: 'run', name: 'MODEL BUILDER!', count: 1, bonus: 20000 },
    ]);
    expect(state.milestones).toEqual([
      { id: '10-streak', kind: 'streak', text: 'MODEL MAYHEM!', bonus: 0 },
      { id: '10-run', kind: 'run', text: 'MODEL BUILDER!', bonus: 20_000 },
    ]);
  });
  it('preserves 2x/3x/4x threshold awards and emits only their configured streak milestones', () => {
    let state = start([prompt('single', false)], () => 0, 0);
    const awards = new Map([[5, 40_000], [10, 60_000], [20, 80_000]]);
    for (let completion = 1; completion <= 20; completion += 1) {
      state = complete(state);
      expect(state.lastAward).toBe(awards.get(completion) ?? (completion < 5 ? 20_000 : completion < 10 ? 40_000 : 60_000));
      expect(state.milestones.length).toBe(awards.has(completion) ? 1 : 0);
      if (completion < 20) state = tick(state, 1100);
    }
    expect(state.score).toBe(960_000);
  });
  it('retains the best available scenario when no higher tier exists', () => {
    const entry = prompt('limited', false);
    entry.variants = [{ id: 'available', difficulty: 1, instruction: 'Available', keys: entry.keys, sheet: entry.sheet, deadlineMs: 90_000 }];
    let state = start([entry]);
    state = next(tick(state, 60_000));
    expect(state.difficulty).toBe(3);
    expect(state.prompt.variantId).toBe('available');
    expect(state.promptRemainingMs).toBe(90_000);
  });

  it('keeps a fully earned run bonus when the round expires during its success hold', () => {
    let state = ordinaryFive(start(Array.from({ length: 8 }, (_, index) => prompt(`entry-${index}`)), () => 0, 1, 7100));
    state = complete(next(state));
    expect(state.lastRunAward).toBe(20_000);
    state = tick(state, 500);
    expect(state.phase).toBe('results');
    expect(state.score).toBe(220_000);
    expect(state.cleanRuns).toBe(1);
  });
  it('does not replace the active scenario when time crosses a difficulty boundary', () => {
    const entry = prompt('long', false);
    entry.variants = [1, 2].map(difficulty => ({ id: `tier-${difficulty}`, difficulty: difficulty as 1 | 2, instruction: 'Long task', keys: entry.keys, sheet: entry.sheet, deadlineMs: 90_000 }));
    let state = tick(start([entry]), 30_000);
    expect(state.difficulty).toBe(1);
    expect(state.prompt.variantId).toBe('tier-1');
    expect(state.promptRemainingMs).toBe(60_000);
    state = next(state);
    expect(state.difficulty).toBe(2);
    expect(state.prompt.variantId).toBe('tier-2');
    expect(state.promptRemainingMs).toBe(90_000);
  });

});

it('counts successful run prompts for the avatar ring without filling it for a timeout', () => {
  let state = ordinaryFive(start(Array.from({ length: 12 }, (_, index) => prompt(`entry-${index}`)), () => 0.75));
  expect(state.themedRun?.entryIds).toHaveLength(3);
  expect(state.themedRun?.completed).toBe(0);
  state = complete(state);
  expect(state.themedRun?.completed).toBe(1);
  state = tick(state, 1100);
  state = tick(state, 5000);
  expect(state.themedRun?.index).toBe(2);
  expect(state.themedRun?.completed).toBe(1);
  state = roundReducer(state, { type: 'pause' });
  expect(state.themedRun?.completed).toBe(1);
  state = roundReducer(state, { type: 'resume' });
  state = tick(state, 3000);
  state = complete(state);
  expect(state.themedRun?.completed).toBe(2);
  expect(state.lastRunAward).toBe(0);
});

it('retains and groups earned run bonuses and streak milestones through prompt changes, then resets on a new round', () => {
  let state = start(Array.from({ length: 40 }, (_, index) => prompt(`entry-${index}`)));
  for (let i = 0; i < 21; i++) state = next(state);
  expect(state.awards).toEqual([
    { kind: 'streak', name: 'HOT STREAK!', count: 1, bonus: 0 },
    { kind: 'run', name: 'MODEL BUILDER!', count: 3, bonus: 60000 },
    { kind: 'streak', name: 'MODEL MAYHEM!', count: 1, bonus: 0 },
    { kind: 'streak', name: 'KEYBOARD OVERDRIVE!', count: 1, bonus: 0 },
  ]);
  expect(state.score).toBe(1100000);
  const awards = state.awards;
  state = tick(state, 90000);
  expect(state.phase).toBe('results');
  expect(state.awards).toEqual(awards);
  expect(state.score).toBe(1100000);
  state = roundReducer(state, { type: 'start' });
  expect(state.awards).toEqual([]);
  expect(state.score).toBe(0);
});


it('counts a re-earned streak milestone without fabricating a bonus', () => {
  let state = start([prompt('single', false)], () => 0, 0);
  state = ordinaryFive(state);
  expect(state.awards).toEqual([{ kind: 'streak', name: 'HOT STREAK!', count: 1, bonus: 0 }]);
  state = roundReducer(state, { type: 'keyDown', code: 'KeyX' });
  state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
  state = next(state);
  state = ordinaryFive(state);
  expect(state.awards).toEqual([{ kind: 'streak', name: 'HOT STREAK!', count: 2, bonus: 0 }]);
});
