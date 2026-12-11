import { expect, it, vi } from 'vitest';
import { createRound } from '../game/round';
import { STREAK_CALLOUTS } from '../game/round-config';
import { createAnnouncer } from './announcer';

function streakState(streak: number) {
  return { ...createRound({ random: () => 0 }), streak, completions: streak, milestones: [{ kind: 'streak' as const, id: `${streak}-streak`, text: STREAK_CALLOUTS[streak]!, bonus: 0 }] };
}

it('preserves a ranked ladder throughout a round and chooses afresh for the next round', () => {
  let draw = 0;
  const announcer = createAnnouncer(() => draw);
  announcer.startRound();
  expect([5, 10, 20, 30].map(streak => announcer.callout(streakState(streak))!.text)).toEqual(['XL!', 'XXL!', 'XXXL!', 'XXXXL!']);
  draw = 0.99;
  announcer.startRound();
  expect([5, 10, 20, 30].map(streak => announcer.callout(streakState(streak))!.text)).toEqual(['CELL-TACULAR!', 'CELL-TROCITY!', 'CELL-IMANJARO!', 'CELL-POCALYPSE!']);
  expect(announcer.callout(streakState(50))!.text).toBe('CELL-SINGULARITY!');
  expect(announcer.callout(streakState(75))!.text).toBe('CELL-INFINITY!');
});

it('adds no ordinary-success or per-key popup and consumes no random draw for them', () => {
  const random = vi.fn(() => 0);
  const announcer = createAnnouncer(random);
  const state = createRound();
  expect(announcer.callout(state)).toBeNull();
  expect(announcer.callout({ ...state, completions: 1, acceptedKeys: ['Control'] })).toBeNull();
  expect(random).not.toHaveBeenCalled();
});

it('varies run wording within the actual theme without immediate repeats or changing earned bonuses', () => {
  const announcer = createAnnouncer(() => 0);
  for (const [id, first] of [['formatting', 'FORMAT FRENZY!'], ['structure', 'GRIDQUAKE!'], ['navigation', 'REFERENCE RAMPAGE!'], ['pasting', 'MASTERPASTER!'], ['formulas', 'FORMULA FRENZY!']]) {
    const state = {
      ...createRound(), completions: 7,
      themedRun: { theme: { id, label: id, callout: first }, entryIds: ['a', 'b', 'c', 'd', 'e'], completed: 5, index: 4, flawless: true, basePoints: 50_000 },
      milestones: [{ kind: 'run' as const, id: '7-run', text: first, bonus: 50_000 }],
    };
    const snapshot = JSON.stringify(state);
    const one = announcer.callout(state)!;
    const two = announcer.callout(state)!;
    expect(one).toMatchObject({ text: first, kind: 'run', bonus: 50_000, completion: 7 });
    expect(two.text).not.toBe(one.text);
    expect(JSON.stringify(state)).toBe(snapshot);
  }
});

it('shows both the ranked streak and thematic run when they are earned together', () => {
  const announcer = createAnnouncer(() => 0.99);
  announcer.startRound();
  const state = streakState(10);
  const combined = { ...state, milestones: [...state.milestones, { kind: 'run' as const, id: '10-run', text: 'MASTERPASTER!', bonus: 50_000 }] };
  expect(announcer.callout(combined)).toMatchObject({ text: 'CELL-TROCITY!', kind: 'run', bonus: 50_000 });
  expect(announcer.callout(combined)!.detail).toBeTruthy();
});

it('uses a separate cosmetic source from gameplay and leaves the authoritative award names unchanged', () => {
  const random = vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Gameplay randomness consumed'); });
  try {
    const announcer = createAnnouncer();
    announcer.startRound();
    const state = streakState(5);
    const original = JSON.stringify(state);
    expect(announcer.callout(state)).not.toBeNull();
    expect(JSON.stringify(state)).toBe(original);
  } finally { random.mockRestore(); }
});
