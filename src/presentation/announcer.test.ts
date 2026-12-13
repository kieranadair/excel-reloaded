import { expect, it } from 'vitest';
import { createRound } from '../game/round';
import { createAnnouncer } from './announcer';

it('shows the actual earned accomplishment and bonus without a ranked ladder', () => {
  const announcer = createAnnouncer();
  const state = { ...createRound({ random: () => 0 }), completions: 15, streak: 15,
    milestones: [{ kind: 'streak' as const, id: '15-streak', text: 'MODEL MAYHEM!', bonus: 50_000 }] };
  const snapshot = JSON.stringify(state);
  expect(announcer.callout(state)).toEqual({ text: 'MODEL MAYHEM!', detail: undefined, completion: 15, kind: 'streak', bonus: 50_000 });
  expect(JSON.stringify(state)).toBe(snapshot);
});

it('adds no ordinary-success or per-key popup', () => {
  const announcer = createAnnouncer();
  const state = createRound();
  expect(announcer.callout(state)).toBeNull();
  expect(announcer.callout({ ...state, completions: 1, acceptedKeys: ['Control'] })).toBeNull();
});

it('shows both earned names and the combined bonus when ring and five-clean rewards coincide', () => {
  const state = { ...createRound({ random: () => 0 }), completions: 10,
    milestones: [
      { kind: 'streak' as const, id: '10-streak', text: 'MODEL MAYHEM!', bonus: 50_000 },
      { kind: 'run' as const, id: '10-run', text: 'MASTERPASTER!', bonus: 50_000 },
    ] };
  expect(createAnnouncer().callout(state)).toEqual({ text: 'MODEL MAYHEM!', detail: 'MASTERPASTER!', kind: 'streak', bonus: 100_000, completion: 10 });
});
