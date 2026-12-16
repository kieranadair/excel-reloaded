import { expect, it } from 'vitest';
import { createBattle, battleReducer } from './battle';
import { CHORD_PROMPTS } from './content';

it('starts together after countdown and lets the player damage the opponent without advancing it', () => {
  let battle = createBattle({ promptAt: () => CHORD_PROMPTS[0], seed: 13 });
  battle = battleReducer(battle, { type: 'tick', elapsedMs: 3000 });
  expect(battle.phase).toBe('playing');
  const prompt = battle.players[0].prompt;
  for (const key of prompt.keys) battle = battleReducer(battle, { type: 'keyDown', code: key.code });
  expect(battle.players[0].completions).toBe(1);
  expect(battle.players[1].completions).toBe(0);
  expect(battle.health).toEqual([1000, 980]);
  expect(battle.players[1].prompt).toEqual(prompt);
});

function finishPlayer(battle: ReturnType<typeof createBattle>) {
  const prompt = battle.players[0].prompt;
  const send = (event: Parameters<typeof battleReducer>[1]) => { battle = battleReducer(battle, event); };
  if (prompt.kind === 'chord') {
    for (const input of prompt.keys) send({ type: 'keyDown', code: input.code });
    for (const input of prompt.keys) send({ type: 'keyUp', code: input.code });
  } else for (const input of prompt.keys) {
    for (const code of input.chord ?? [input.code]) send({ type: 'keyDown', code, key: input.character });
    for (const code of [...(input.chord ?? [input.code])].reverse()) send({ type: 'keyUp', code });
  }
  return battle;
}

it('rewards every five clean challenges, resets on miss, and locks all damage at knockout', () => {
  let battle = battleReducer(createBattle({ promptAt: () => CHORD_PROMPTS[0], seed: 77 }), { type: 'tick', elapsedMs: 3000 });
  for (let index = 0; index < 5; index++) {
    battle = finishPlayer(battle);
    if (index < 4) battle = battleReducer(battle, { type: 'tick', elapsedMs: 1100 });
  }
  expect(battle.health[1]).toBe(860);
  expect(battle.attacks.at(-1)).toMatchObject({ special: true, specialOrdinal: 1 });
  battle = battleReducer(battle, { type: 'tick', elapsedMs: 1100 });
  battle = battleReducer(battle, { type: 'keyDown', code: 'Unidentified' });
  battle = battleReducer(battle, { type: 'keyUp', code: 'Unidentified' });
  expect(battle.players[0].streak).toBe(0);
  battle = finishPlayer(battle);
  expect(battle.health[1]).toBe(845);
  while (battle.phase !== 'finished') {
    battle = battleReducer(battle, { type: 'tick', elapsedMs: 1100 });
    battle = finishPlayer(battle);
  }
  expect(battle.winner).toBe(0);
  expect(battle.health[1]).toBe(0);
  expect(battleReducer(battle, { type: 'tick', elapsedMs: 999999 })).toBe(battle);
  expect(finishPlayer(battle)).toBe(battle);
});

it('retains fixed five-clean specials across successive groups', () => {
  let battle = battleReducer(createBattle({ promptAt: () => CHORD_PROMPTS[0], computer: false }), { type: 'tick', elapsedMs: 3000 });
  for (let completion = 1; completion <= 15; completion++) {
    battle = finishPlayer(battle);
    expect(battle.attacks.at(-1)?.special).toBe(completion % 5 === 0);
    if (completion < 15) battle = battleReducer(battle, { type: 'tick', elapsedMs: 1100 });
  }
  expect(battle.players[0].awards.map(award => [award.target, award.bonus])).toEqual([[5, 50000], [5, 50000], [5, 50000]]);
});

it('keeps both clocks live while hidden and CPU results independent of clock tick partitioning', () => {
  const start = () => createBattle({ seed: 8 });
  let whole = battleReducer(start(), { type: 'tick', elapsedMs: 95000 });
  let pieces = battleReducer(start(), { type: 'blur' });
  for (let index = 0; index < 950; index++) pieces = battleReducer(pieces, { type: 'tick', elapsedMs: 100 });
  expect(whole.phase).toBe('playing');
  expect(whole.players[0].timeouts).toBeGreaterThan(0);
  expect(whole.players[1].completions).toBeGreaterThan(0);
  expect(whole.players[1].errors).toBeGreaterThan(0);
  expect(pieces.health).toEqual(whole.health);
  expect(pieces.players.map(round => [round.completions, round.timeouts])).toEqual(whole.players.map(round => [round.completions, round.timeouts]));
  whole = battleReducer(whole, { type: 'tick', elapsedMs: 1000000 });
  expect(whole.phase).toBe('finished');
  expect(whole.winner).toBe(1);
});

it('blocks countdown-held keys and preserves player input when an incoming hit lands', () => {
  let battle = createBattle({ promptAt: () => CHORD_PROMPTS[0], seed: 13 });
  for (const key of battle.players[0].prompt.keys) battle = battleReducer(battle, { type: 'keyDown', code: key.code });
  battle = battleReducer(battle, { type: 'tick', elapsedMs: 3000 });
  expect(battle.players[0].completions).toBe(0);
  const held = battle.players[0].heldCodes;
  battle = battleReducer(battle, { type: 'tick', elapsedMs: battle.players[0].prompt.deadlineMs - 1 });
  expect(battle.health[0]).toBeLessThan(1000);
  expect(battle.players[0].heldCodes).toEqual(held);
  expect(battle.players[0].errors).toBe(0);
});

it('keeps a fully specified schedule identical even when players request different chunks', async () => {
  const { createBattleSchedule } = await import('./battle-schedule');
  const left = createBattleSchedule(81);
  const right = createBattleSchedule(81);
  const late = left.at(10000);
  right.at(8000); right.at(0); right.at(32); right.at(64); right.at(96);
  expect(right.at(10000)).toEqual(late);
  expect(right.at(10000).sheet).toEqual(late.sheet);
  const categoryMix = Array.from({ length: 5 }, (_, index) => left.at(index).kind);
  expect(categoryMix.filter(kind => kind === 'formula')).toHaveLength(1);
});

it('weights real formula and ordered execution and reproduces a tick from the same snapshot', () => {
  const formula = createBattle({ promptAt: () => ({ ...CHORD_PROMPTS[0], kind: 'formula' }), seed: 43 });
  const started = battleReducer(formula, { type: 'tick', elapsedMs: 3000 });
  const completed = finishPlayer(started);
  expect(completed.health[1]).toBe(955);
  const future = { type: 'tick' as const, elapsedMs: 60000 };
  const first = battleReducer(started, future);
  const second = battleReducer(started, future);
  expect(first.health).toEqual(second.health);
  expect(first.players.map(player => player.completions)).toEqual(second.players.map(player => player.completions));
});

it('resolves simultaneous lethal inputs as a draw in either seat order', () => {
  const prompt = { ...CHORD_PROMPTS[0], keys: [{ code: 'KeyA', label: 'A' }] };
  const initial = battleReducer(createBattle({ promptAt: () => prompt, seed: 13 }), { type: 'tick', elapsedMs: 3000 });
  for (const sides of [[0, 1], [1, 0]] as const) {
    const result = battleReducer({ ...initial, health: [20, 20] }, {
      type: 'inputs', elapsedMs: 0,
      inputs: sides.map(side => ({ side, event: { type: 'keyDown', code: 'KeyA' } })),
    });
    expect(result.phase).toBe('finished');
    expect(result.outcome).toBe('draw');
    expect(result.winner).toBeNull();
    expect(result.health).toEqual([0, 0]);
    expect(result.attacks.map(attack => attack.atMs)).toEqual([0, 0]);
    expect(battleReducer(result, { type: 'tick', elapsedMs: 1000 })).toBe(result);
  }
});

it('batches a real CPU deadline with equal-time keyboard input but preserves earlier knockouts', () => {
  const prompt = { ...CHORD_PROMPTS[0], keys: [{ code: 'KeyA', label: 'A' }] };
  const initial = battleReducer(createBattle({ promptAt: () => prompt, seed: 13 }), { type: 'tick', elapsedMs: 3000 });
  const at = (elapsedMs: number) => battleReducer({ ...initial, health: [20, 20], cpuRemainingMs: 100, cpuMistake: false }, {
    type: 'inputs', elapsedMs, inputs: [{ side: 0, event: { type: 'keyDown', code: 'KeyA' } }],
  });
  expect(at(100)).toMatchObject({ phase: 'finished', outcome: 'draw', winner: null, elapsedMs: 100, health: [0, 0] });
  expect(at(99)).toMatchObject({ phase: 'finished', outcome: 'knockout', winner: 0, elapsedMs: 99, health: [20, 0] });
  expect(at(101)).toMatchObject({ phase: 'finished', outcome: 'knockout', winner: 1, elapsedMs: 100, health: [0, 20] });
});
it('records a draw without increasing either visit-only counter', async () => {
  const { recordBattleResult } = await import('./battle');
  const record = { wins: 2, losses: 3 };
  expect(recordBattleResult(record, 'draw')).toBe(record);
  expect(recordBattleResult(record, 'win')).toEqual({ wins: 3, losses: 3 });
  expect(recordBattleResult(record, 'loss')).toEqual({ wins: 2, losses: 4 });
});
