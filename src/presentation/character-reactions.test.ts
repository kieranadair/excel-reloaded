import { expect, it, vi } from 'vitest';
import { createRound, roundReducer } from '../game/round';
import { CHORD_PROMPTS } from '../game/content';
import { createCharacterReactions } from './character-reactions';
import { characterIds, characters } from './character';

function playing() {
  return roundReducer(createRound({ prompts: [CHORD_PROMPTS[0]], random: () => 0, rewardRandom: () => 0 }), { type: 'start' });
}

it('chooses a signature on every five-clean bonus and remembers each character across recovery/replay', () => {
  const reactions = createCharacterReactions(() => 0);
  const before = { ...playing(), completions: 4, streak: 4 };
  const earned = { ...before, completions: 5, streak: 5, lastStreakAward: 50_000 };
  for (const character of characterIds) {
    const first = reactions.observe(before, earned, character)!;
    expect(first.signatureIndex).toBe(0);
    expect(characters[character].signatures[first.signatureIndex!]).toBeDefined();
    expect(reactions.observe(earned, earned, character)).toBeNull();
    expect(reactions.reset().action).toBe('idle');
    const recovered = reactions.observe(before, earned, character)!;
    expect(recovered.signatureIndex).toBe(1);
    const next = reactions.observe({ ...earned, lastStreakAward: 50_000 }, { ...earned, completions: 10, lastStreakAward: 50_000 }, character)!;
    expect(next.signatureIndex).toBe(0);
  }
});


it('varies basic reactions without turning ordinary/run/higher-streak successes into signatures', () => {
  const reactions = createCharacterReactions(() => 0);
  const before = playing();
  const correct = roundReducer(before, { type: 'keyDown', code: 'ControlLeft' });
  expect(reactions.observe(before, correct, 'max-cells')).toMatchObject({ action: 'input', basicIndex: 0 });
  expect(reactions.observe(before, correct, 'max-cells')).toMatchObject({ action: 'input', basicIndex: 1 });
  const completed = { ...before, completions: 1 };
  const first = reactions.observe(before, completed, 'max-cells')!;
  const second = reactions.observe(before, completed, 'max-cells')!;
  expect(first.basicIndex).not.toBe(second.basicIndex);
  expect(first.signatureIndex).toBeUndefined();
  const milestone = { ...before, completions: 1, streak: 30, lastStreakAward: 0, milestones: [{ id: '30', kind: 'streak' as const, text: 'UNSTOPPABLE', bonus: 0 }] };
  expect(reactions.observe({ ...before, lastStreakAward: 0 }, milestone, 'max-cells')).toMatchObject({ action: 'milestone' });
  expect(reactions.observe({ ...before, lastStreakAward: 0 }, milestone, 'max-cells')!.signatureIndex).toBeUndefined();
});

it('uses an isolated default random source and never mutates authoritative gameplay', () => {
  const before = { ...playing(), completions: 4, streak: 4 };
  const earned = { ...before, completions: 5, streak: 5, lastStreakAward: 50_000 };
  const snapshot = JSON.stringify([before, earned]);
  const gameplayRandom = vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Gameplay RNG consumed'); });
  try {
    const reactions = createCharacterReactions();
    for (const id of characterIds) reactions.observe(before, earned, id);
    expect(JSON.stringify([before, earned])).toBe(snapshot);
  } finally { gameplayRandom.mockRestore(); }
});

it('keeps actual prompt order, scoring, timing and success holds identical across different cosmetic choices', () => {
  function simulate(characterId: typeof characterIds[number], random: () => number) {
    const reactions = createCharacterReactions(random);
    let state = playing();
    for (let i = 0; i < 12; i++) {
      for (const code of ['ControlLeft', 'ShiftLeft', 'Digit5']) {
        const next = roundReducer(state, { type: 'keyDown', code });
        reactions.observe(state, next, characterId);
        state = next;
      }
      expect(state.successRemainingMs).toBe(1100);
      for (const code of ['ControlLeft', 'ShiftLeft', 'Digit5']) state = roundReducer(state, { type: 'keyUp', code });
      const next = roundReducer(state, { type: 'tick', elapsedMs: 1100 });
      reactions.observe(state, next, characterId);
      state = next;
    }
    return JSON.stringify(state);
  }
  expect(simulate('max-cells', () => 0)).toBe(simulate('rhea-decksheet', () => .99));
  expect(simulate('robocopy', () => .1)).toBe(simulate('luke-cellwalker', () => .7));
  expect(simulate('zero-cell', () => .4)).toBe(simulate('nia-array', () => .9));
  expect(simulate('sheet-racer', () => .1)).toBe(simulate('0-08', () => .8));
});

it('occasionally delivers distinct character catchphrases with at least three completions between lines', () => {
  for (const characterId of characterIds) {
    const reactions = createCharacterReactions(() => 0);
    const base = playing();
    const spoken: { completion: number; line: string }[] = [];
    for (let completion = 1; completion <= 12; completion++) {
      const reaction = reactions.observe({ ...base, completions: completion - 1 }, { ...base, completions: completion }, characterId)!;
      if (reaction.catchphrase) spoken.push({ completion, line: reaction.catchphrase });
    }
    expect(spoken).toHaveLength(4);
    expect(spoken[0].completion).toBe(3);
    expect(spoken.every((line, index) => index === 0 || line.completion - spoken[index - 1].completion >= 3)).toBe(true);
    expect(spoken.every((line, index) => index === 0 || line.line !== spoken[index - 1].line)).toBe(true);
  }
});

it('keeps speech optional, absent on individual keys and misses, and subordinate to signature moves', () => {
  const quiet = createCharacterReactions(() => .99);
  const base = playing();
  for (let completion = 1; completion <= 12; completion++) {
    expect(quiet.observe({ ...base, completions: completion - 1 }, { ...base, completions: completion }, 'nia-array')!.catchphrase).toBeUndefined();
  }
  const eager = createCharacterReactions(() => 0);
  expect(eager.observe(base, { ...base, acceptedKeys: ['Control'] }, 'nia-array')!.catchphrase).toBeUndefined();
  expect(eager.observe(base, { ...base, errors: 1 }, 'nia-array')!.catchphrase).toBeUndefined();
  const signature = eager.observe({ ...base, completions: 4, streak: 4 }, { ...base, completions: 5, streak: 5, lastStreakAward: 50_000 }, 'nia-array')!;
  expect(signature.signatureIndex).toBeDefined();
  expect(signature.catchphrase).toBeUndefined();
  eager.reset();
  expect(eager.observe(base, { ...base, completions: 1 }, 'nia-array')!.catchphrase).toBeUndefined();
});
