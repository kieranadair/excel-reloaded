import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import { CHORD_PROMPTS, GAME_PROMPTS } from './content';
import type { GamePrompt, RoundState } from './types';

function startRound(durationMs = 90_000): RoundState {
  return roundReducer(createRound({ durationMs, prompts: [CHORD_PROMPTS[0]], random: () => 0 }), { type: 'start' });
}

function press(state: RoundState, ...codes: string[]): RoundState {
  return codes.reduce((next, code) => roundReducer(next, { type: 'keyDown', code }), state);
}

function releaseAll(state: RoundState): RoundState {
  return state.heldCodes.reduce((next, code) => roundReducer(next, { type: 'keyUp', code }), state);
}

function tick(state: RoundState, elapsedMs: number): RoundState {
  return roundReducer(state, { type: 'tick', elapsedMs });
}

describe('chord round gameplay', () => {
  it('accepts a reverse-order chord and awards a speed-sensitive completion', () => {
    const state = press(tick(startRound(), 1_000), 'Digit5', 'ShiftRight', 'ControlLeft');
    expect(state.phase).toBe('success');
    expect(state.score).toBe(18_000);
    expect(state.completions).toBe(1);
    expect(state.streak).toBe(1);
    expect(state.acceptedKeys).toEqual(['Digit5', 'Shift', 'Control']);
  });
  it('rejects wrong keys, retains progress, and requires the extra key to be released', () => {
    let state = press(startRound(), 'ControlLeft', 'KeyX', 'ShiftLeft', 'Digit5');
    expect(state.phase).toBe('playing');
    expect(state.errors).toBe(1);
    expect(state.acceptedKeys).toEqual(['Control', 'Shift', 'Digit5']);
    state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
    expect(state.phase).toBe('success');
    expect(state.streak).toBe(0);
    expect(state.score).toBe(20_000);
  });
  it('ignores repeats and requires release of held modifiers between prompts', () => {
    let state = press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5');
    state = tick(state, 1_100);
    state = roundReducer(state, { type: 'keyUp', code: 'Digit5' });
    state = press(state, 'Digit5');
    expect(state.phase).toBe('playing');
    expect(state.completions).toBe(1);
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft', repeat: true });
    expect(state.completions).toBe(1);
    state = releaseAll(state);
    state = press(state, 'ControlRight', 'ShiftRight', 'Digit5');
    expect(state.completions).toBe(2);
  });

  it('holds success for 1.1 seconds while round time runs, then gives a full deadline', () => {
    let state = press(tick(startRound(), 1_000), 'ControlLeft', 'ShiftLeft', 'Digit5');
    state = tick(state, 1_099);
    expect(state.phase).toBe('success');
    expect(state.roundRemainingMs).toBe(87_901);
    expect(state.promptRemainingMs).toBe(4_000);
    state = press(state, 'KeyX');
    expect(state.errors).toBe(0);
    state = tick(state, 1);
    expect(state.phase).toBe('playing');
    expect(state.promptRemainingMs).toBe(5_000);
  });

  it('times out at the prompt deadline and cannot award unfinished input at round zero', () => {
    let state = press(startRound(), 'ControlLeft', 'ShiftLeft');
    state = tick(state, 5_000);
    expect(state.timeouts).toBe(1);
    expect(state.score).toBe(0);
    expect(state.acceptedKeys).toEqual([]);
    expect(state.promptRemainingMs).toBe(5_000);
    state = press(tick(startRound(500), 500), 'ControlLeft', 'ShiftLeft', 'Digit5');
    expect(state.phase).toBe('results');
    expect(state.score).toBe(0);
    expect(state.completions).toBe(0);
  });

  it('clears held keys on focus loss without freezing timers or accepting stale keys', () => {
    let state = press(tick(startRound(), 700), 'ControlLeft');
    state = roundReducer(state, { type: 'blur' });
    expect(state.heldCodes).toEqual([]);
    state = tick(state, 1000);
    expect(state.phase).toBe('playing');
    expect(state.roundRemainingMs).toBe(88300);
    expect(state.promptRemainingMs).toBe(3300);
    state = roundReducer(state, { type: 'keyDown', code: 'ControlLeft', repeat: true });
    state = press(state, 'ShiftLeft', 'Digit5');
    expect(state.completions).toBe(0);
    state = roundReducer(state, { type: 'keyUp', code: 'ControlLeft' });
    state = press(state, 'ControlLeft');
    expect(state.completions).toBe(1);
    expect(state.lastAward).toBe(16600);
  });

  it('consumes the success hold during focus loss and starts the next prompt on time', () => {
    let state = tick(press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5'), 400);
    state = roundReducer(state, { type: 'blur' });
    state = tick(state, 1000);
    expect(state.phase).toBe('playing');
    expect(state.roundRemainingMs).toBe(88600);
    expect(state.promptRemainingMs).toBe(4700);
  });

  it('earns additional groups of5,10,15,20 and25 with bonuses increasing by50,000', () => {
    let state = startRound(300_000);
    const earnedAt = [5, 15, 30, 50, 75];
    const bonuses = [50_000, 100_000, 150_000, 200_000, 250_000];
    let earned = 0;
    for (let completion = 1; completion <= 75; completion++) {
      state = press(releaseAll(state), 'ControlLeft', 'ShiftLeft', 'Digit5');
      expect(state.lastAward).toBe(20_000);
      const tier = earnedAt.indexOf(completion);
      if (tier >= 0) earned += bonuses[tier];
      expect(state.lastStreakAward).toBe(tier >= 0 ? bonuses[tier] : 0);
      expect(state.score).toBe(completion * 20_000 + earned);
      if (completion < 75) state = tick(state, 1100);
    }
    expect(state.bestStreak).toBe(75);
    expect(state.awards.filter(item => item.kind === 'streak').map(item => [item.target, item.bonus])).toEqual([
      [5, 50_000], [10, 100_000], [15, 150_000], [20, 200_000], [25, 250_000],
    ]);
  });

  it('keeps the unlocked tier on miss and timeout, excludes recovery, and resets on replay', () => {
    const complete = (current: RoundState) => tick(press(releaseAll(current), 'ControlLeft', 'ShiftLeft', 'Digit5'), 1100);
    let state = startRound(300_000);
    for (let index = 0; index < 8; index++) state = complete(state);
    expect(state.streakReward).toEqual({ tier: 1, progress: 3 });
    state = press(state, 'KeyX');
    expect(state.streakReward).toEqual({ tier: 1, progress: 0 });
    state = complete(state);
    expect(state.streakReward.progress).toBe(0);
    for (let index = 0; index < 9; index++) state = complete(state);
    expect(state.lastStreakAward).toBe(0);
    state = press(releaseAll(state), 'ControlLeft', 'ShiftLeft', 'Digit5');
    expect(state.lastStreakAward).toBe(100_000);
    expect(state.bestStreak).toBe(10);
    state = tick(releaseAll(state), 1100);
    state = complete(state);
    expect(state.streakReward).toEqual({ tier: 2, progress: 1 });
    state = tick(state, state.promptRemainingMs);
    expect(state.streakReward).toEqual({ tier: 2, progress: 0 });
    expect(state.bestStreak).toBe(11);
    state = roundReducer(state, { type: 'start' });
    expect(state.streakReward).toEqual({ tier: 0, progress: 0 });
    expect(state.awards).toEqual([]);
  });

  it('samples each entry once per shuffled bag without repeating across bags', () => {
    let state = roundReducer(createRound({ prompts: CHORD_PROMPTS, random: () => 0 }), { type: 'start' });
    const seen: string[] = [];
    for (let index = 0; index < 12; index += 1) {
      seen.push(state.prompt.id);
      state = tick(state, 5_000);
    }
    for (let index = 0; index < seen.length; index += 3) {
      expect(new Set(seen.slice(index, index + 3)).size).toBe(3);
    }
    expect(seen.every((id, index) => index === 0 || id !== seen[index - 1])).toBe(true);
  });

  it('replays with a clean in-memory summary', () => {
    let state = press(startRound(500), 'ControlLeft', 'ShiftLeft', 'Digit5');
    state = tick(state, 500);
    expect(state.score).toBe(20_000);
    expect(state.phase).toBe('results');
    state = roundReducer(state, { type: 'start' });
    expect(state.phase).toBe('playing');
    expect(state.score).toBe(0);
    expect(state.completions).toBe(0);
    expect(state.roundRemainingMs).toBe(500);
  });

  it('rejects a final key arriving exactly at the old prompt deadline', () => {
    let state = press(startRound(), 'ControlLeft', 'ShiftLeft');
    state = tick(state, 5_000);
    state = press(state, 'Digit5');
    expect(state.completions).toBe(0);
    expect(state.timeouts).toBe(1);
    expect(state.score).toBe(0);
    expect(state.acceptedKeys).toEqual(['Digit5']);
  });

  it('blocks keys pressed during success from completing the following prompt', () => {
    let state = press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5');
    state = releaseAll(state);
    state = press(state, 'ControlRight', 'ShiftRight', 'Digit5');
    state = tick(state, 1_100);
    state = roundReducer(state, { type: 'keyDown', code: 'Digit5', repeat: true });
    expect(state.completions).toBe(1);
    expect(state.acceptedKeys).toEqual([]);
    state = roundReducer(state, { type: 'keyUp', code: 'Digit5' });
    state = press(state, 'Digit5');
    expect(state.completions).toBe(1);
    state = press(releaseAll(state), 'Digit5', 'ShiftLeft', 'ControlLeft');
    expect(state.completions).toBe(2);
  });

  it('processes long elapsed intervals across prompt deadlines and stops at round end', () => {
    let state = tick(startRound(), 17_000);
    expect(state.timeouts).toBe(3);
    expect(state.roundRemainingMs).toBe(73_000);
    expect(state.promptRemainingMs).toBe(3_000);
    state = tick(state, 100_000);
    expect(state.phase).toBe('results');
    expect(state.roundRemainingMs).toBe(0);
    expect(state.timeouts).toBe(17);
    expect(state.score).toBe(0);
    expect(tick(state, 5_000)).toEqual(state);
  });

});

const autoFit: GamePrompt = {
  ...CHORD_PROMPTS[0], id: 'autofit-column', kind: 'ordered',
  keys: [{ code: 'Alt', label: 'Alt' }, { code: 'KeyH', label: 'H' }, { code: 'KeyO', label: 'O' }, { code: 'KeyI', label: 'I' }],
  basePoints: 25_000, deadlineMs: 10_000,
};

it('follows an ordered ribbon path and awards its own deadline and point tier', () => {
  let state = roundReducer(createRound({ prompts: [autoFit] }), { type: 'start' });
  state = tick(state, 2_000);
  for (const code of ['AltLeft', 'KeyH', 'KeyO']) {
    state = releaseAll(press(state, code));
    expect(state.phase).toBe('playing');
  }
  state = press(state, 'KeyI');
  expect(state.phase).toBe('success');
  expect(state.score).toBe(45_000);
  expect(state.acceptedKeys).toEqual(['Alt', 'KeyH', 'KeyO', 'KeyI']);
  state = tick(state, 1_100);
  expect(state.promptRemainingMs).toBe(10_000);
});

it('keeps ordered progress after mistakes and blocks incompatible held modifiers', () => {
  let state = roundReducer(createRound({ prompts: [autoFit] }), { type: 'start' });
  state = press(state, 'AltLeft', 'KeyO');
  expect(state.errors).toBe(1);
  expect(state.acceptedKeys).toEqual(['Alt']);
  state = releaseAll(state);
  state = press(state, 'ControlLeft', 'KeyH');
  expect(state.acceptedKeys).toEqual(['Alt']);
  state = press(releaseAll(state), 'KeyH', 'KeyX', 'KeyO');
  expect(state.acceptedKeys).toEqual(['Alt', 'KeyH']);
  state = press(releaseAll(state), 'KeyO', 'KeyI');
  expect(state.phase).toBe('success');
  expect(state.streak).toBe(0);
});

it('requires distinct presses for repeated ordered letters and ignores auto-repeat', () => {
  const repeated = { ...autoFit, keys: [autoFit.keys[0], autoFit.keys[1], autoFit.keys[1]] };
  let state = roundReducer(createRound({ prompts: [repeated] }), { type: 'start' });
  state = press(state, 'AltLeft', 'KeyH');
  state = roundReducer(state, { type: 'keyDown', code: 'KeyH', repeat: true });
  expect(state.acceptedKeys).toEqual(['Alt', 'KeyH']);
  state = press(state, 'KeyH');
  expect(state.completions).toBe(0);
  state = roundReducer(state, { type: 'keyUp', code: 'KeyH' });
  state = press(state, 'KeyH');
  expect(state.completions).toBe(1);
});

it('preserves ordered progress on focus loss while ignoring stale repeat input', () => {
  let state = roundReducer(createRound({ prompts: [autoFit] }), { type: 'start' });
  state = press(state, 'AltLeft');
  state = roundReducer(state, { type: 'blur' });
  state = roundReducer(state, { type: 'keyDown', code: 'AltLeft', repeat: true });
  expect(state.acceptedKeys).toEqual(['Alt']);
  state = press(state, 'KeyH', 'KeyO', 'KeyI');
  expect(state.phase).toBe('success');
});

it('mixes entries fairly within each category while selecting AutoFit fixtures separately', () => {
  let seed = 42;
  const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  let state = roundReducer(createRound({ random, durationMs: 5_000_000, themedRunChance: 0 }), { type: 'start' });
  const seen: string[] = [];
  const headings = new Set<string>();
  for (let index = 0; index < 250; index += 1) {
    seen.push(state.prompt.id);
    if (state.prompt.id === 'autofit-column') headings.add(state.prompt.sheet.heading);
    state = tick(state, state.prompt.deadlineMs);
  }
  for (const formula of [false, true]) {
    const entries = GAME_PROMPTS.filter(prompt => (prompt.kind === 'formula') === formula);
    const ids = new Set(entries.map(prompt => prompt.id));
    const categoryDraws = seen.filter(id => ids.has(id));
    for (let index = 0; index + entries.length <= categoryDraws.length; index += entries.length) {
      expect(new Set(categoryDraws.slice(index, index + entries.length))).toEqual(ids);
    }
  }
  for (let index = 0; index < seen.length; index += 5) {
    expect(seen.slice(index, index + 5).filter(id => GAME_PROMPTS.find(prompt => prompt.id === id)!.kind === 'formula')).toHaveLength(1);
  }
  expect(seen.every((id, index) => index === 0 || id !== seen[index - 1])).toBe(true);
  expect(headings.size).toBeGreaterThan(0);
});

it('does not miss or complete when correct chord keys are tapped separately, and completes only on overlap', () => {
  let state = press(startRound(), 'ControlLeft');
  state = roundReducer(state, { type: 'keyUp', code: 'ControlLeft' });
  state = press(state, 'ShiftRight');
  state = roundReducer(state, { type: 'keyUp', code: 'ShiftRight' });
  state = press(state, 'Digit5');
  expect(state.phase).toBe('playing');
  expect(state.heldCodes).toEqual(['Digit5']);
  expect(state.errors).toBe(0);
  expect(state.score).toBe(0);
  state = press(state, 'ControlRight', 'ShiftLeft');
  expect(state.phase).toBe('success');
  expect(state.errors).toBe(0);
  expect(state.streak).toBe(1);
});

it('fills progress only on clean completion; a miss resets immediately and a recovered prompt does not rebuild', () => {
  let state = press(startRound(), 'ControlLeft');
  expect(state.streak).toBe(0);
  state = press(state, 'ShiftLeft');
  expect(state.streak).toBe(0);
  state = press(state, 'Digit5');
  expect(state.streak).toBe(1);
  state = tick(releaseAll(state), 1100);
  state = press(state, 'KeyX');
  expect(state.streak).toBe(0);
  state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
  state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
  expect(state.lastAward).toBe(20000);
  expect(state.streak).toBe(0);
  state = tick(releaseAll(state), 1100);
  state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
  expect(state.streak).toBe(1);
});

it('empties progress on timeout without changing the next prompt allowance', () => {
  let state = press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5');
  state = tick(releaseAll(state), 1100);
  state = tick(state, 5000);
  expect(state.timeouts).toBe(1);
  expect(state.streak).toBe(0);
  expect(state.promptRemainingMs).toBe(5000);
});

it('provides a bounded completion summary including recovery, timeout and final partial work without keystrokes', () => {
  let state = startRound(9000);
  state = press(tick(state, 1000), 'ControlLeft', 'ShiftLeft', 'Digit5');
  state = tick(releaseAll(state), 1100);
  state = press(state, 'KeyX');
  state = tick(releaseAll(state), 5000);
  state = tick(state, 1900);
  expect(state.phase).toBe('results');
  expect(state.promptSummaries.map(prompt => [prompt.status, prompt.workMs, prompt.errors, prompt.points])).toEqual([
    ['clean', 1000, 0, 18000], ['timeout', 5000, 1, 0], ['unfinished', 1900, 0, 0],
  ]);
  expect(state.successHoldMs).toBe(1100);
  expect(JSON.stringify(state.promptSummaries)).not.toContain('Control');
});
