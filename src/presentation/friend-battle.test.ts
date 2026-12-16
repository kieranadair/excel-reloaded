import { expect, it } from 'vitest';
import { createFriendRoom, joinFriendRoom, roomMessage, roomSnapshot, advanceFriendRoom } from '../../server/battle-room';
import { createFriendChannel } from './friend-battle';
import { FRIEND_PROTOCOL_VERSION } from '../shared/friend-battle';
import type { FriendMessage } from '../shared/friend-battle';

it('lights inputs locally, applies only authoritative damage and preserves each seats left-hand perspective', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: side === 0 ? 'max-cells' : 'robocopy' }, 2).room;
  room = advanceFriendRoom(room, 6602);
  const sent: FriendMessage[] = [];
  const guest = createFriendChannel(roomSnapshot(room, 1), message => sent.push(message));
  let state = guest.initial;
  expect(guest.rivalId).toBe('max-cells');
  expect(state.players[0].prompt.kind).toBe('ordered');
  const keys = state.players[0].prompt.keys;
  state = guest.reduce(state, { type: 'keyDown', code: keys[0].code });
  expect(state.players[0].heldCodes).toContain(keys[0].code);
  for (const key of keys.slice(1)) state = guest.reduce(state, { type: 'keyDown', code: key.code });
  expect(state.players[0].completions).toBe(1);
  expect(state.health).toEqual([1000, 1000]);
  expect(sent).toHaveLength(1);
  room = roomMessage(room, 1, sent[0], 6602).room;
  let received = state;
  guest.subscribe(next => { received = next; });
  guest.receive(roomSnapshot(room, 1));
  expect(received.health).toEqual([1000, 970]);
  expect(received.attacks.at(-1)?.side).toBe(0);
  expect(JSON.stringify(sent)).not.toContain('code');
  const host = createFriendChannel(roomSnapshot(room, 0), () => {});
  expect(host.initial.health).toEqual([970, 1000]);
  expect(host.initial.attacks.at(-1)?.side).toBe(1);
});

it('waits for authoritative prompt boundaries and restores late schedule windows without exposing rival keys', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2).room;
  room = advanceFriendRoom(room, 6602);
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

it('keeps pending readiness through older acknowledgement and shares sequence with combat', async () => {
  const { createFriendSetup } = await import('./friend-battle');
  const snapshot = roomSnapshot(joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!, 0);
  const setup = createFriendSetup();
  setup.receive(snapshot);
  expect(setup.message(snapshot, 'ready', 'max-cells')).toMatchObject({ sequence: 1 });
  expect(setup.receive(snapshot)).toEqual({ ready: null, characterId: null });
  setup.sent(8);
  expect(setup.quit(snapshot)).toMatchObject({ sequence: 9 });
  setup.reset({ ...snapshot, acknowledged: 5 });
  expect(setup.message(snapshot, 'ready', 'max-cells')).toMatchObject({ sequence: 6 });
});

it('discards unacknowledged inputs and held chords when rebuilding from an authoritative reconnect snapshot', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2).room;
  room = advanceFriendRoom(room, 6602);
  const old = createFriendChannel(roomSnapshot(room, 0), () => {});
  old.reduce(old.initial, { type: 'keyDown', code: 'ControlLeft' });
  const sent: FriendMessage[] = [];
  const restored = createFriendChannel(roomSnapshot(room, 0), message => sent.push(message));
  expect(restored.initial.players[0].heldCodes).toEqual([]);
  let state = restored.initial;
  for (const key of state.players[0].prompt.keys) state = restored.reduce(state, { type: 'keyDown', code: key.code });
  expect(sent[0]).toMatchObject({ sequence: 2 });
});

it('retries a lost socket for ten seconds, restores a snapshot, and never turns an outage into a forfeit', async () => {
  const { vi } = await import('vitest');
  const { createFriendConnection } = await import('./friend-connection');
  vi.useFakeTimers();
  const sockets: { readyState: number; onmessage: ((event: { data: string }) => void) | null; onclose: ((event: { code: number }) => void) | null; onerror: (() => void) | null; send: ReturnType<typeof vi.fn>; close: ReturnType<typeof vi.fn> }[] = [];
  const snapshots = vi.fn(); const lost = vi.fn(); const failed = vi.fn();
  const open = () => {
    const socket = { readyState: 1, onmessage: null, onclose: null, onerror: null, send: vi.fn(), close: vi.fn() };
    sockets.push(socket); return socket as unknown as WebSocket;
  };
  const snapshot = roomSnapshot(createFriendRoom(0, 81, 'host'), 0);
  const connection = createFriendConnection(open, { snapshot: snapshots, lost, failed });
  try {
    sockets[0].onmessage!({ data: JSON.stringify(snapshot) });
    sockets[0].onclose!({ code: 1006 });
    expect(lost).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(500);
    sockets[1].onmessage!({ data: JSON.stringify({ ...snapshot, revision: 1 }) });
    expect(snapshots.mock.calls.at(-1)?.[1]).toBe(true);
    sockets[1].onclose!({ code: 1006 });
    vi.advanceTimersByTime(10000);
    expect(failed).toHaveBeenCalledOnce();
    expect(sockets.length).toBeLessThanOrEqual(7);
    expect(connection.send({ type: 'quit', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0 })).toBe(false);
  } finally { connection.close(); vi.useRealTimers(); }
});

it('keeps heartbeat cadence despite frequent rival snapshots and fails stalled claim acknowledgements', async () => {
  const { vi } = await import('vitest');
  const { createFriendConnection } = await import('./friend-connection');
  vi.useFakeTimers();
  const socket = { readyState: 1, onmessage: null as ((event: { data: string }) => void) | null, onclose: null, onerror: null, close: vi.fn(), send: vi.fn() };
  const failed = vi.fn();
  const connection = createFriendConnection(() => socket as unknown as WebSocket, { snapshot: () => {}, lost: () => {}, failed });
  const snapshot = roomSnapshot(createFriendRoom(0, 81, 'host'), 0);
  try {
    socket.onmessage!({ data: JSON.stringify(snapshot) });
    for (let second = 1; second <= 24; second++) {
      vi.advanceTimersByTime(1000);
      socket.onmessage!({ data: 'pong' });
      socket.onmessage!({ data: JSON.stringify({ ...snapshot, revision: second }) });
    }
    expect(socket.send.mock.calls.filter(([message]) => message === 'ping')).toHaveLength(6);
    expect(failed).not.toHaveBeenCalled();
    connection.send({ type: 'quit', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0 });
    for (let second = 0; second < 10; second++) { vi.advanceTimersByTime(1000); socket.onmessage!({ data: 'pong' }); }
    expect(failed).toHaveBeenCalledOnce();
  } finally { connection.close(); vi.useRealTimers(); }
});

it('routes invitation copy and renewal keys while preserving native clipboard chords', async () => {
  const { invitationKeyAction } = await import('./friend-battle');
  expect(invitationKeyAction({ code: 'KeyC' }, 'waiting')).toBe('copy');
  expect(invitationKeyAction({ code: 'KeyC', ctrlKey: true }, 'waiting')).toBe('native');
  expect(invitationKeyAction({ code: 'KeyC', metaKey: true }, 'waiting')).toBe('native');
  expect(invitationKeyAction({ code: 'Enter' }, 'waiting')).toBe('none');
  expect(invitationKeyAction({ code: 'Escape' }, 'waiting')).toBe('none');
  expect(invitationKeyAction({ code: 'Enter' }, 'expired')).toBe('renew');
  expect(invitationKeyAction({ code: 'Escape' }, 'expired')).toBe('exit');
});

it('handles authoritative unused-invitation expiry separately from service failure and stops reconnecting', async () => {
  const { vi } = await import('vitest');
  const { createFriendConnection } = await import('./friend-connection');
  vi.useFakeTimers();
  const socket = { readyState: 1, onmessage: null as ((event: { data: string }) => void) | null, onclose: null, onerror: null, close: vi.fn(), send: vi.fn() };
  const expired = vi.fn(); const failed = vi.fn(); const open = vi.fn(() => socket as unknown as WebSocket);
  const connection = createFriendConnection(open, { snapshot: () => {}, lost: () => {}, failed, expired });
  try {
    socket.onmessage!({ data: JSON.stringify(roomSnapshot(createFriendRoom(1000, 81, 'host'), 0, 181000)) });
    expect(expired).toHaveBeenCalledOnce();
    expect(failed).not.toHaveBeenCalled();
    vi.advanceTimersByTime(20000);
    expect(open).toHaveBeenCalledOnce();
    expect(connection.send({ type: 'quit', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0 })).toBe(false);
  } finally { connection.close(); vi.useRealTimers(); }
});

it('retains pending highlights until acknowledged and restores a locked seat without resending actions', async () => {
  const { createFriendSetup } = await import('./friend-battle');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  const setup = createFriendSetup();
  const before = roomSnapshot(room, 1);
  expect(setup.receive(before).characterId).toBe('rhea-decksheet');
  const pick = setup.message(before, 'configure', 'nia-array');
  expect(setup.receive(before).characterId).toBeNull();
  room = roomMessage(room, 1, pick, 100).room;
  expect(setup.receive(roomSnapshot(room, 1))).toEqual({ ready: false, characterId: 'nia-array' });
  room = roomMessage(room, 1, setup.message(roomSnapshot(room, 1), 'ready', 'nia-array'), 300).room;
  const restored = JSON.parse(JSON.stringify(roomSnapshot(room, 1, 4000)));
  setup.reset(restored);
  expect(setup.receive(restored)).toEqual({ ready: true, characterId: 'nia-array' });
  expect(restored.lockedAt).toEqual([null, 300]);
});
