import { expect, it } from 'vitest';
import { createFriendRoom, joinFriendRoom, roomMessage, roomSnapshot, advanceFriendRoom } from '../../server/battle-room';
import { createFriendChannel } from './friend-battle';
import { BATTLE_SCHEDULE_VERSION } from '../game/battle-schedule';
import type { FriendMessage } from '../shared/friend-battle';

it('lights inputs locally, applies only authoritative damage and preserves each seats left-hand perspective', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: BATTLE_SCHEDULE_VERSION, battleId: 0, bestOf: 3, characterId: side === 0 ? 'max-cells' : 'robocopy' }, 2).room;
  room = advanceFriendRoom(room, 3202);
  const sent: FriendMessage[] = [];
  const guest = createFriendChannel(roomSnapshot(room, 1), message => sent.push(message));
  let state = guest.initial;
  expect(guest.rivalId).toBe('max-cells');
  const keys = state.players[0].prompt.keys;
  state = guest.reduce(state, { type: 'keyDown', code: keys[0].code });
  expect(state.players[0].heldCodes).toContain(keys[0].code);
  for (const key of keys.slice(1)) state = guest.reduce(state, { type: 'keyDown', code: key.code });
  expect(state.players[0].completions).toBe(1);
  expect(state.health).toEqual([1000, 1000]);
  expect(sent).toHaveLength(1);
  room = roomMessage(room, 1, sent[0], 3202).room;
  let received = state;
  guest.subscribe(next => { received = next; });
  guest.receive(roomSnapshot(room, 1));
  expect(received.health).toEqual([1000, 980]);
  expect(received.attacks.at(-1)?.side).toBe(0);
  expect(JSON.stringify(sent)).not.toContain('code');
  const host = createFriendChannel(roomSnapshot(room, 0), () => {});
  expect(host.initial.health).toEqual([980, 1000]);
  expect(host.initial.attacks.at(-1)?.side).toBe(1);
});

it('waits for authoritative prompt boundaries and restores late schedule windows without exposing rival keys', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: BATTLE_SCHEDULE_VERSION, battleId: 0, bestOf: 3, characterId: 'max-cells' }, 2).room;
  room = advanceFriendRoom(room, 3202);
  const channel = createFriendChannel(roomSnapshot(room, 0), () => {});
  const predicted = channel.reduce(channel.initial, { type: 'tick', elapsedMs: 20000 });
  expect(predicted.players[0].timeouts).toBe(0);
  expect(predicted.health).toEqual([1000, 1000]);
  room = advanceFriendRoom(room, 180000);
  const later = roomSnapshot(room, 0);
  expect(later.firstPrompt).toBeGreaterThan(0);
  const restored = createFriendChannel(JSON.parse(JSON.stringify(later)), () => {});
  expect(restored.initial.players[0].prompt.id).toBe(room.battle!.players[0].prompt.id);
});

it('keeps a pending host format through an older acknowledgement and a quick ready message', async () => {
  const { createFriendSetup } = await import('./friend-battle');
  const snapshot = roomSnapshot(joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!, 0);
  const setup = createFriendSetup(3);
  setup.receive(snapshot);
  const format = setup.message(snapshot, 'format', 'max-cells', 5);
  expect(format).toMatchObject({ sequence: 1, bestOf: 5 });
  expect(setup.receive(snapshot)).toEqual({ format: 5, ready: null });
  const ready = setup.message(snapshot, 'ready', 'max-cells');
  expect(ready).toMatchObject({ sequence: 2, bestOf: 5 });
});
