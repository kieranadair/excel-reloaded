import { expect, it, vi } from 'vitest';
import { createBattle, type BattleSide, type BattleState } from '../game/battle';
import { createBattlePresentation } from './battle-presentation';
import { attackFrame, extensions } from './battle-effects';

function activeBattle(): BattleState {
  return { ...createBattle({ seed: 81, computer: false }), phase: 'playing', countdownMs: 0 };
}

function completion(state: BattleState, side: BattleSide, special = false): BattleState {
  const players: BattleState['players'] = [...state.players];
  players[side] = { ...players[side], completions: players[side].completions + 1,
    phase: 'success', lastStreakAward: special ? 50_000 : 0 };
  const id = state.attackSequence + 1;
  return { ...state, players, attackSequence: id,
    attacks: [...state.attacks, { id, side, damage: special ? 60 : 20, special, specialOrdinal: state.attacks.filter(attack => attack.side === side && attack.special).length + Number(special), atMs: state.elapsedMs }] };
}

it('keeps overlapping attacks from both seats and pairs each special with its avatar move', () => {
  const initial = activeBattle();
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  const outgoing = completion(initial, 0);
  presentation.observe(outgoing, true);
  presentation.advance(200, true);
  const incoming = completion(outgoing, 1, true);
  presentation.observe(incoming, true);
  presentation.observe({ ...incoming }, true);
  const frame = presentation.snapshot();
  expect(frame.effects).toHaveLength(2);
  expect(frame.effects[0]).toMatchObject({ side: 0, start: 0, characterId: 'max-cells' });
  expect(frame.effects[1]).toMatchObject({ side: 1, start: 200, characterId: 'robocopy' });
  expect(frame.reactions[1]).toMatchObject({ action: 'milestone', signatureIndex: frame.effects[1].signatureIndex });
  expect(attackFrame(frame.visualTime - frame.effects[0].start).flying).toBe(true);
  expect(attackFrame(frame.visualTime - frame.effects[1].start, extensions.robocopy[frame.effects[1].signatureIndex!].launch).contact).toBe(false);
  expect(incoming.health).toEqual([1000, 1000]);
});

it('waits for the last overlapping contact before KO and finishes its settle before showing results', () => {
  const initial = activeBattle();
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  const special = completion(initial, 0, true);
  presentation.observe(special, true);
  presentation.advance(200, true);
  const final = { ...completion(special, 1), phase: 'finished' as const, outcome: 'knockout' as const, winner: 1 as const };
  presentation.observe(final, true);
  const contact = extensions['max-cells'][presentation.snapshot().effects[0].signatureIndex!].launch + 800;
  presentation.advance(contact - 200, true);
  expect(attackFrame(presentation.snapshot().visualTime, extensions['max-cells'][presentation.snapshot().effects[0].signatureIndex!].launch).contact).toBe(true);
  expect(presentation.snapshot().knockout).toMatchObject({ charge: 0, impact: false, ready: false });
  presentation.advance(120, true);
  expect(presentation.snapshot().knockout.charge).toBe(0);
  presentation.advance(650, true);
  expect(presentation.snapshot().knockout).toMatchObject({ charge: 1, impact: true, exit: 0, ready: false });
  presentation.advance(1000, true);
  expect(presentation.snapshot().knockout).toMatchObject({ exit: 1, ready: false });
  presentation.advance(449, true);
  expect(presentation.snapshot().knockout.ready).toBe(false);
  presentation.advance(1, true);
  expect(presentation.snapshot().knockout.ready).toBe(true);
});

it('discards unfocused attacks without a backlog and resumes an existing KO at its visible pose', () => {
  const initial = activeBattle();
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  const hit = completion(initial, 0);
  presentation.observe(hit, true);
  presentation.clearTransient();
  const hiddenHit = completion(hit, 1, true);
  presentation.advance(5000, false);
  presentation.observe(hiddenHit, false);
  presentation.clearTransient();
  presentation.observe({ ...hiddenHit }, true);
  expect(presentation.snapshot().effects).toEqual([]);
  expect(presentation.snapshot().reactions.every(reaction => reaction.action === 'idle')).toBe(true);
  expect(presentation.snapshot().visualTime).toBe(0);
  const finished = { ...hiddenHit, phase: 'finished' as const, outcome: 'draw' as const, winner: null };
  presentation.observe(finished, true);
  presentation.advance(445, true);
  const pose = presentation.snapshot().knockout;
  expect(pose.charge).toBeCloseTo(.5);
  presentation.clearTransient();
  presentation.advance(10_000, false);
  presentation.observe({ ...finished }, false);
  expect(presentation.snapshot().knockout).toEqual(pose);
  presentation.clearTransient();
  presentation.advance(325, true);
  expect(presentation.snapshot().knockout).toMatchObject({ charge: 1, impact: true, ready: false });
  presentation.advance(1450, true);
  expect(presentation.snapshot().knockout.ready).toBe(true);
});

it('shows a miss for 600ms of visible time without cancelling queued projectiles', () => {
  const initial = activeBattle();
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  const incoming = completion(initial, 1);
  presentation.observe(incoming, true);
  const missed: BattleState = { ...incoming, players: [{ ...incoming.players[0], errors: 1 }, incoming.players[1]] };
  presentation.observe(missed, true);
  expect(presentation.snapshot().miss).toBe(1);
  expect(presentation.snapshot().reactions[0].action).toBe('miss');
  expect(presentation.snapshot().effects).toHaveLength(1);
  presentation.advance(599, true);
  presentation.advance(10_000, false);
  expect(presentation.snapshot().miss).toBe(1);
  presentation.advance(1, true);
  expect(presentation.snapshot().miss).toBeUndefined();
  presentation.observe({ ...missed, players: [{ ...missed.players[0], errors: 2 }, missed.players[1]] }, true);
  expect(presentation.snapshot().miss).toBe(2);
  presentation.clearTransient();
  expect(presentation.snapshot().miss).toBeUndefined();
});

it('bounds the presentation queue when one authoritative snapshot includes many attacks', () => {
  const initial = activeBattle();
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  let next = initial;
  for (let index = 0; index < 14; index++) next = completion(next, index % 2 as BattleSide);
  presentation.observe(next, true);
  expect(presentation.snapshot().effects).toHaveLength(12);
  expect(presentation.snapshot().effects[0].id).toBe(3);
  expect(presentation.snapshot().effects.at(-1)?.id).toBe(14);
});

it('uses supplied cosmetic randomness for ordinary avatar moves as well as specials', () => {
  const initial = activeBattle();
  const random = vi.fn(() => .5);
  const presentation = createBattlePresentation(initial, ['max-cells', 'robocopy'], random);
  presentation.observe(completion(initial, 0), true);
  expect(random).toHaveBeenCalled();
  expect(presentation.snapshot().reactions[0]).toMatchObject({ action: 'success', basicIndex: 2 });
});

it('keeps themed specials identical across mirrored clients, duplicate snapshots and missed presentation history', () => {
  const initial = activeBattle();
  const left = createBattlePresentation(initial, ['max-cells', 'robocopy'], () => 0);
  const mirror = (state: BattleState): BattleState => ({ ...state,
    players: [state.players[1], state.players[0]],
    attacks: state.attacks.map(attack => ({ ...attack, side: attack.side === 0 ? 1 : 0 })),
  });
  const right = createBattlePresentation(mirror(initial), ['robocopy', 'max-cells'], () => .99);
  let state = initial;
  let previousLine: string | undefined;
  let previousMove: number | undefined;
  for (let index = 0; index < 8; index++) {
    state = completion(state, 1, true);
    left.observe(state, true);
    right.observe(mirror(state), true);
    right.observe(mirror(state), true);
    const attack = left.snapshot().effects.at(-1)!;
    const received = right.snapshot().effects.at(-1)!;
    expect(received).toMatchObject({ callout: attack.callout, signatureIndex: attack.signatureIndex, side: 0 });
    expect(attack.callout).toMatch(/COPY|DIRECTIVE|COOPERATION|DOLLAR|COMPLIANCE|PROTECT/);
    expect(attack.callout).not.toBe(previousLine);
    expect(attack.signatureIndex).not.toBe(previousMove);
    previousLine = attack.callout; previousMove = attack.signatureIndex;
  }
  const late = createBattlePresentation(initial, ['max-cells', 'robocopy']);
  late.observe(state, true);
  expect(late.snapshot().effects.at(-1)).toMatchObject({ callout: previousLine, signatureIndex: previousMove });
});
