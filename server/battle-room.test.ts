import { expect, it, vi } from 'vitest';
import { createFriendRoom, joinFriendRoom, roomMessage, roomSnapshot } from './battle-room';
import { BATTLE_SCHEDULE_VERSION } from '../src/game/battle-schedule';

it('gives exactly two private seats the same explicit schedule and starts only after both ready', () => {
  let room = createFriendRoom(1000, 81, 'host-capability');
  expect(roomSnapshot(room, 0).phase).toBe('waiting');
  room = joinFriendRoom(room, 2000, 'guest-capability')!;
  expect(joinFriendRoom(room, 2001, 'third-seat')).toBeNull();
  room = roomMessage(room, 0, { type: 'ready', sequence: 1, version: BATTLE_SCHEDULE_VERSION, characterId: 'max-cells' }, 2100).room;
  expect(roomSnapshot(room, 0).phase).toBe('waiting');
  room = roomMessage(room, 1, { type: 'ready', sequence: 1, version: BATTLE_SCHEDULE_VERSION, characterId: 'max-cells' }, 2200).room;
  const left = roomSnapshot(room, 0);
  const right = roomSnapshot(room, 1);
  expect(left.phase).toBe('countdown');
  expect(left.prompts).toEqual(right.prompts);
  expect(left.prompts).toHaveLength(32);
  expect(left.startAt).toBe(5200);
  expect(JSON.stringify(left)).not.toContain('capability');
  expect(joinFriendRoom(createFriendRoom(0, 1, 'host'), 30 * 60_000, 'late')).toBeNull();
});

it('accepts sequenced progress once, rejects impossible claims, and repairs clocks after serialization', async () => {
  const { advanceFriendRoom, restoreFriendRoom } = await import('./battle-room');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  const ready = (sequence: number) => ({ type: 'ready', sequence, version: BATTLE_SCHEDULE_VERSION, characterId: 'max-cells' });
  room = roomMessage(room, 0, ready(1), 2).room;
  room = roomMessage(room, 1, ready(1), 3).room;
  const claim = { type: 'complete', sequence: 2, version: BATTLE_SCHEDULE_VERSION, index: 0, promptId: room.battle!.players[0].prompt.id };
  expect(roomMessage(room, 0, claim, 3004).accepted).toBe(false);
  const accepted = roomMessage(room, 0, claim, 3203);
  expect(accepted.accepted).toBe(true);
  room = accepted.room;
  expect(room.battle!.health).toEqual([1000, 980]);
  expect(room.battle!.players[1].completions).toBe(0);
  expect(roomMessage(room, 0, claim, 3204).accepted).toBe(false);
  expect(roomMessage(room, 0, { ...claim, sequence: 4 }, 3204).accepted).toBe(false);
  expect(roomMessage(room, 1, { ...claim, version: 'obsolete' }, 3204).accepted).toBe(false);
  expect(roomMessage(room, 1, { ...claim, damage: 1000 }, 3204).accepted).toBe(false);
  const restored = restoreFriendRoom(JSON.parse(JSON.stringify(room)));
  const advanced = advanceFriendRoom(restored, 4403);
  expect(advanced.battle!.health).toEqual([1000, 980]);
  expect(advanced.battle!.players[0].prompt.id).not.toBe(claim.promptId);
  expect(roomSnapshot(advanced, 0).acknowledged).toBe(2);
  expect(advanceFriendRoom(advanced, 20000).battle!.players[1].timeouts).toBeGreaterThan(0);
});

it('rejects public room requests while disabled and enforces origin before touching bindings', async () => {
  const { handleFriendRequest } = await import('./friend-battle');
  const request = (origin: string) => new Request('https://game.example/api/battle/rooms', { method: 'POST', headers: { Origin: origin } });
  expect(await (await handleFriendRequest(new Request('https://game.example/api/battle/status'), {})).json()).toEqual({ enabled: false });
  expect((await handleFriendRequest(request('https://game.example'), {})).status).toBe(503);
  let calls = 0;
  const env = { FRIEND_BATTLES_ENABLED: 'true', BATTLE_ROOMS: { idFromName: (name: string) => name, get: () => ({ fetch: async () => { calls++; return new Response(null, { status: 204 }); } }) } };
  expect((await handleFriendRequest(request('https://evil.example'), env)).status).toBe(403);
  expect(calls).toBe(0);
  expect((await handleFriendRequest(new Request('https://game.example/api/battle/rooms/not-a-room/join', { method: 'POST', headers: { Origin: 'https://game.example' } }), env)).status).toBe(400);
  expect(calls).toBe(0);
});

it('resolves equal server-time lethal claims as a draw and a later timestamp as a knockout', async () => {
  const { advanceFriendRoom } = await import('./battle-room');
  const setup = () => {
    let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
    for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: BATTLE_SCHEDULE_VERSION, characterId: 'max-cells' }, 2).room;
    room = advanceFriendRoom(room, 3202);
    room.battle!.health = [20, 20];
    return room;
  };
  const complete = (room: ReturnType<typeof setup>, side: 0 | 1, at: number) => roomMessage(room, side, { type: 'complete', sequence: 2, version: BATTLE_SCHEDULE_VERSION, index: 0, promptId: room.battle!.players[side].prompt.id }, at);
  for (const order of [[0, 1], [1, 0]] as const) {
    let room = setup();
    room = complete(room, order[0], 3302).room;
    room = complete(room, order[1], 3302).room;
    expect(advanceFriendRoom(room, 3303).battle!.outcome).toBe('draw');
  }
  let room = complete(setup(), 0, 3302).room;
  const late = complete(room, 1, 3303);
  expect(late.accepted).toBe(false);
  expect(late.room.battle!.winner).toBe(0);
});

it('creates capped invitations through real SQLite-backed request adapters and retains seats after restoration', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { BattleRoom } = await import('./battle-object');
  const { handleFriendRequest } = await import('./friend-battle');
  const databases = new Map<string, InstanceType<typeof DatabaseSync>>();
  const contexts = new Map<string, ConstructorParameters<typeof BattleRoom>[0]>();
  const instances = new Map<string, InstanceType<typeof BattleRoom>>();
  const namespace = {
    idFromName: (name: string) => name,
    get(id: unknown) {
      const key = String(id);
      if (!instances.has(key)) {
        let context = contexts.get(key);
        if (!context) {
          const db = new DatabaseSync(':memory:'); databases.set(key, db);
          context = { storage: {
            sql: { exec: (sql: string, ...values: import('node:sqlite').SQLInputValue[]) => { const rows = db.prepare(sql).all(...values); return { toArray: () => rows }; } },
            setAlarm: async () => {},
            transactionSync: (callback: () => unknown) => { db.exec('BEGIN'); try { const value = callback(); db.exec('COMMIT'); return value; } catch (error) { db.exec('ROLLBACK'); throw error; } },
          }, getWebSockets: () => [] } as unknown as ConstructorParameters<typeof BattleRoom>[0];
          contexts.set(key, context);
        }
        instances.set(key, new BattleRoom(context));
      }
      return instances.get(key)!;
    },
  };
  const env = { FRIEND_BATTLES_ENABLED: 'true', BATTLE_ROOMS: namespace };
  const post = (path: string) => new Request('https://game.example' + path, { method: 'POST', headers: { Origin: 'https://game.example', 'CF-Connecting-IP': '192.0.2.1' } });
  try {
    const response = await handleFriendRequest(post('/api/battle/rooms'), env);
    expect(response.status).toBe(200);
    const host = await response.json();
    expect(host.id).toMatch(/^[a-f0-9]{32}$/);
    expect(host.capability).toMatch(/^[a-f0-9]{64}$/);
    const joined = await handleFriendRequest(post(`/api/battle/rooms/${host.id}/join`), env);
    expect(joined.status).toBe(200);
    expect((await joined.json()).capability).not.toBe(host.capability);
    instances.delete(host.id);
    expect((await handleFriendRequest(post(`/api/battle/rooms/${host.id}/join`), env)).status).toBe(409);
    for (let index = 0; index < 3; index++) expect((await handleFriendRequest(post('/api/battle/rooms'), env)).status).toBe(200);
    expect((await handleFriendRequest(post('/api/battle/rooms'), env)).status).toBe(429);
  } finally { for (const db of databases.values()) db.close(); }
});


it('can initialize the Worker and answer its disabled capability without request-time randomness', async () => {
  vi.resetModules();
  const entropy = vi.spyOn(globalThis.crypto, 'getRandomValues').mockImplementation(() => { throw new Error('Worker global-scope randomness forbidden'); });
  try {
    const worker = (await import('./worker')).default;
    const response = await worker.fetch(new Request('https://game.example/api/battle/status'), { RESULTS_ENABLED: 'false', ASSETS: { fetch: async () => new Response('game') } }, { waitUntil: () => {} });
    expect(await response.json()).toEqual({ enabled: false });
  } finally { entropy.mockRestore(); }
});
