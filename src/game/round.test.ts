import { describe, expect, it } from 'vitest';
import { createRound, roundReducer } from './round';
import { multiplierProgress } from './multiplier';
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
    expect(state.multiplier).toBe(1);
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

  it('freezes both timers while paused and resumes progress after an explicit countdown', () => {
    let state = press(tick(startRound(), 700), 'ControlLeft');
    state = roundReducer(state, { type: 'pause' });
    state = tick(state, 10_000);
    expect(state.roundRemainingMs).toBe(89_300);
    expect(state.promptRemainingMs).toBe(4_300);
    expect(state.acceptedKeys).toEqual(['Control']);
    expect(state.heldCodes).toEqual([]);
    state = roundReducer(state, { type: 'resume' });
    state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
    state = tick(state, 2_999);
    expect(state.phase).toBe('countdown');
    expect(state.roundRemainingMs).toBe(89_300);
    state = tick(state, 1);
    expect(state.phase).toBe('playing');
    expect(state.completions).toBe(0);
    state = press(releaseAll(state), 'ControlLeft', 'ShiftLeft', 'Digit5');
    expect(state.score).toBe(18_600);
  });

  it('preserves the remaining success hold through pause and countdown', () => {
    let state = tick(press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5'), 400);
    state = roundReducer(state, { type: 'pause' });
    state = tick(state, 5_000);
    state = roundReducer(state, { type: 'resume' });
    state = tick(state, 3_000);
    expect(state.phase).toBe('success');
    expect(state.successRemainingMs).toBe(700);
    expect(state.roundRemainingMs).toBe(89_600);
    state = tick(state, 700);
    expect(state.phase).toBe('playing');
    expect(state.roundRemainingMs).toBe(88_900);
    expect(state.promptRemainingMs).toBe(5_000);
  });

  it('awards a threshold completion with the new multiplier and resets it on a mistake', () => {
    let state = startRound();
    for (let completion = 1; completion <= 5; completion += 1) {
      state = press(releaseAll(state), 'ControlLeft', 'ShiftLeft', 'Digit5');
      if (completion < 5) state = tick(state, 1_100);
    }
    expect(state.score).toBe(120_000);
    expect(state.lastAward).toBe(40_000);
    expect(state.multiplier).toBe(2);
    expect(state.bestStreak).toBe(5);
    state = tick(releaseAll(state), 1_100);
    state = press(state, 'KeyX');
    state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
    state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
    expect(state.streak).toBe(0);
    expect(state.lastAward).toBe(20_000);
    state = tick(releaseAll(state), 1_100);
    state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
    expect(state.streak).toBe(1);
    expect(state.bestStreak).toBe(5);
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

it('preserves ordered progress through pause and refuses stale countdown modifiers', () => {
  let state = roundReducer(createRound({ prompts: [autoFit] }), { type: 'start' });
  state = press(state, 'AltLeft');
  state = roundReducer(state, { type: 'pause' });
  state = roundReducer(state, { type: 'resume' });
  state = press(state, 'AltLeft');
  state = tick(state, 3_000);
  state = press(state, 'KeyH');
  expect(state.acceptedKeys).toEqual(['Alt']);
  state = press(releaseAll(state), 'KeyH', 'KeyO', 'KeyI');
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

it.each([
  [4, 1, 4, 5, 2, 20000],
  [5, 2, 0, 5, 3, 40000],
  [9, 2, 4, 5, 3, 40000],
  [10, 3, 0, 10, 4, 60000],
  [19, 3, 9, 10, 4, 60000],
  [20, 4, 10, 10, null, 80000],
  [30, 4, 10, 10, null, 80000],
] as const)('shows correct multiplier progress after %i clean completions', (streak, multiplier, filled, total, nextMultiplier, award) => {
  let state = startRound();
  for (let i = 0; i < streak; i++) {
    state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
    if (i < streak - 1) state = tick(releaseAll(state), 1100);
  }
  expect(state.multiplier).toBe(multiplier);
  expect(state.lastAward).toBe(award);
  expect(multiplierProgress(state.streak)).toEqual({ multiplier, filled, total, nextMultiplier });
});

it('fills progress only on clean completion; a miss resets immediately and a recovered prompt does not rebuild', () => {
  let state = press(startRound(), 'ControlLeft');
  expect(multiplierProgress(state.streak).filled).toBe(0);
  state = press(state, 'ShiftLeft');
  expect(multiplierProgress(state.streak).filled).toBe(0);
  state = press(state, 'Digit5');
  expect(multiplierProgress(state.streak).filled).toBe(1);
  state = tick(releaseAll(state), 1100);
  state = press(state, 'KeyX');
  expect(multiplierProgress(state.streak)).toEqual({ multiplier: 1, filled: 0, total: 5, nextMultiplier: 2 });
  state = roundReducer(state, { type: 'keyUp', code: 'KeyX' });
  state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
  expect(state.lastAward).toBe(20000);
  expect(multiplierProgress(state.streak).filled).toBe(0);
  state = tick(releaseAll(state), 1100);
  state = press(state, 'ControlLeft', 'ShiftLeft', 'Digit5');
  expect(multiplierProgress(state.streak).filled).toBe(1);
});

it('empties progress on timeout without changing the next prompt allowance', () => {
  let state = press(startRound(), 'ControlLeft', 'ShiftLeft', 'Digit5');
  state = tick(releaseAll(state), 1100);
  state = tick(state, 5000);
  expect(state.timeouts).toBe(1);
  expect(multiplierProgress(state.streak)).toEqual({ multiplier: 1, filled: 0, total: 5, nextMultiplier: 2 });
  expect(state.promptRemainingMs).toBe(5000);
});
