import { expect, it, vi } from 'vitest';
import { createFriendRoom, joinFriendRoom, roomMessage, roomSnapshot, advanceFriendRoom } from './battle-room';
import { FRIEND_PROTOCOL_VERSION } from '../src/shared/friend-battle';

it('gives exactly two private seats the same explicit schedule and starts only after both ready', () => {
  let room = createFriendRoom(1000, 81, 'host-capability');
  expect(roomSnapshot(room, 0).phase).toBe('waiting');
  room = joinFriendRoom(room, 2000, 'guest-capability')!;
  expect(joinFriendRoom(room, 2001, 'third-seat')).toBeNull();
  room = roomMessage(room, 0, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2100).room;
  expect(roomSnapshot(room, 0).phase).toBe('waiting');
  room = roomMessage(room, 1, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2200).room;
  const left = roomSnapshot(room, 0);
  const right = roomSnapshot(room, 1);
  expect(left.phase).toBe('countdown');
  expect(left.prompts).toEqual(right.prompts);
  expect(left.prompts).toHaveLength(32);
  expect(left.startAt).toBe(8600);
  expect(JSON.stringify(left)).not.toContain('capability');
  expect(joinFriendRoom(createFriendRoom(0, 1, 'host'), 180_000, 'late')).toBeNull();
});

it('accepts sequenced progress once, rejects impossible claims, and repairs clocks after serialization', async () => {
  const { advanceFriendRoom, restoreFriendRoom } = await import('./battle-room');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  const ready = (sequence: number) => ({ type: 'ready', sequence, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' });
  room = roomMessage(room, 0, ready(1), 2).room;
  room = roomMessage(room, 1, ready(1), 3).room;
  expect(room.battle!.players[0].prompt.kind).toBe('ordered');
  const claim = { type: 'complete', sequence: 2, version: FRIEND_PROTOCOL_VERSION, battleId: 0, index: 0, promptId: room.battle!.players[0].prompt.id };
  expect(roomMessage(room, 0, claim, 6404).accepted).toBe(false);
  const accepted = roomMessage(room, 0, claim, 6603);
  expect(accepted.accepted).toBe(true);
  room = accepted.room;
  expect(room.battle!.health).toEqual([1000, 970]);
  expect(room.battle!.players[1].completions).toBe(0);
  expect(roomMessage(room, 0, claim, 6604).accepted).toBe(false);
  expect(roomMessage(room, 0, { ...claim, sequence: 4 }, 6604).accepted).toBe(false);
  expect(roomMessage(room, 1, { ...claim, version: 'obsolete' }, 6604).accepted).toBe(false);
  expect(roomMessage(room, 1, { ...claim, damage: 1000 }, 6604).accepted).toBe(false);
  const restored = restoreFriendRoom(JSON.parse(JSON.stringify(room)));
  const advanced = advanceFriendRoom(restored!, 7803);
  expect(advanced.battle!.health).toEqual([1000, 970]);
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
  expect((await handleFriendRequest(new Request('https://game.example/api/battle/rooms?bestOf=3', { method: 'POST', headers: { Origin: 'https://game.example' } }), env)).status).toBe(400);
  expect(calls).toBe(0);
});

it('resolves equal server-time lethal claims as a draw and a later timestamp as a knockout', async () => {
  const { advanceFriendRoom } = await import('./battle-room');
  const setup = () => {
    let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
    for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2).room;
    room = advanceFriendRoom(room, 6602);
    room.battle!.health = [20, 20];
    return room;
  };
  const complete = (room: ReturnType<typeof setup>, side: 0 | 1, at: number) => roomMessage(room, side, { type: 'complete', sequence: 2, version: FRIEND_PROTOCOL_VERSION, battleId: 0, index: 0, promptId: room.battle!.players[side].prompt.id }, at);
  for (const order of [[0, 1], [1, 0]] as const) {
    let room = setup();
    room = complete(room, order[0], 6702).room;
    room = complete(room, order[1], 6702).room;
    const draw = advanceFriendRoom(room, 6703);
    expect(draw.battle!.outcome).toBe('draw');
    expect(draw.tally.score).toEqual([0, 0]);
  }
  let room = complete(setup(), 0, 6702).room;
  const late = complete(room, 1, 6703);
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
  const clock = vi.spyOn(Date, 'now').mockReturnValue(1000);
  const post = (path: string) => new Request('https://game.example' + path, { method: 'POST', body: new Uint8Array(0), headers: { Origin: 'https://game.example', 'CF-Connecting-IP': '192.0.2.1' } });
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
    const unused = [];
    for (let index = 0; index < 3; index++) {
      const response = await handleFriendRequest(post('/api/battle/rooms'), env);
      expect(response.status).toBe(200); unused.push((await response.json()).id);
    }
    expect((await handleFriendRequest(post('/api/battle/rooms'), env)).status).toBe(429);
    clock.mockReturnValue(181000);
    expect((await handleFriendRequest(post(`/api/battle/rooms/${unused[0]}/join`), env)).status).toBe(410);
    const retry = await handleFriendRequest(post('/api/battle/rooms'), env);
    expect(retry.status).toBe(200);
    const fresh = await retry.json();
    expect(fresh.id).not.toBe(unused[0]);
    expect((await handleFriendRequest(post(`/api/battle/rooms/${unused[0]}/join`), env)).status).toBe(410);
    expect((await handleFriendRequest(post(`/api/battle/rooms/${fresh.id}/join`), env)).status).toBe(200);
  } finally { clock.mockRestore(); for (const db of databases.values()) db.close(); }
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

it('requires both players between battles and keeps the same seats, characters and running tally', () => {
  let at = 10;
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  const send = (side: 0 | 1, type: 'ready' | 'complete') => {
    const common = { type, sequence: room.sequences[side] + 1, version: FRIEND_PROTOCOL_VERSION, battleId: room.tally.battleId };
    const message = type === 'ready' ? { ...common, characterId: 'max-cells' } : { ...common, index: 0, promptId: room.battle!.players[side].prompt.id };
    const result = roomMessage(room, side, message, at);
    expect(result.accepted).toBe(true);
    room = result.room;
  };
  const start = () => { send(0, 'ready'); send(1, 'ready'); at += 6600; room = advanceFriendRoom(room, at); };
  const win = () => { room.battle!.health[1] = 20; send(0, 'complete'); room = advanceFriendRoom(room, ++at); };
  start(); win();
  expect(room.tally.score).toEqual([1, 0]);
  const oldPrompt = room.battle!.players[0].prompt.id;
  send(0, 'ready');
  expect(room.battle!.phase).toBe('finished');
  expect(room.tally.score).toEqual([1, 0]);
  send(1, 'ready');
  expect(room.tally.battleId).toBe(1);
  expect(room.battle!.health).toEqual([1000, 1000]);
  expect(room.battle!.players[0].prompt.id).not.toBe(oldPrompt);
  at += 3200; room = advanceFriendRoom(room, at); win();
  expect(room.tally.score).toEqual([2, 0]);
  send(0, 'ready'); send(1, 'ready');
  expect(room.tally.score).toEqual([2, 0]);
  expect(room.seats).toEqual(['host', 'guest']);
  expect(roomMessage(room, 0, { type: 'complete', sequence: room.sequences[0] + 1, battleId: 0, version: FRIEND_PROTOCOL_VERSION, index: 0, promptId: oldPrompt }, ++at).accepted).toBe(false);
});

it('rejects old protocols, best-of claims, format messages and character changes after starting', async () => {
  const { restoreFriendRoom } = await import('./battle-room');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  const ready = { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' };
  expect(roomMessage(room, 0, { ...ready, bestOf: 3 }, 2).accepted).toBe(false);
  expect(roomMessage(room, 0, { ...ready, type: 'format' }, 2).accepted).toBe(false);
  expect(roomMessage(room, 0, { ...ready, version: 'battle-1:old' }, 2).accepted).toBe(false);
  expect(restoreFriendRoom({ ...room, protocol: 'legacy' })).toBeNull();
  expect(restoreFriendRoom(JSON.parse(JSON.stringify(room)))?.seats).toEqual(['host', 'guest']);
  for (const side of [0, 1] as const) room = roomMessage(room, side, ready, 2).room;
  room = advanceFriendRoom(room, 6602);
  room.battle!.health[1] = 20;
  room = roomMessage(room, 0, { type: 'complete', sequence: 2, version: FRIEND_PROTOCOL_VERSION, battleId: 0, index: 0, promptId: room.battle!.players[0].prompt.id }, 6603).room;
  room = advanceFriendRoom(room, 6604);
  expect(roomMessage(room, 0, { ...ready, sequence: 3, characterId: 'robocopy' }, 6605).accepted).toBe(false);
  expect(roomMessage(room, 0, { ...ready, sequence: 3, type: 'configure' }, 6605).accepted).toBe(false);
  expect(room.tally.score).toEqual([1, 0]);
});

it('restores the same seat within ten seconds, then freezes a departed friend until the current battle completes', async () => {
  const { roomConnection, quitFriendRoom } = await import('./battle-room');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  for (const side of [0, 1] as const) room = roomMessage(room, side, { type: 'ready', sequence: 1, version: FRIEND_PROTOCOL_VERSION, battleId: 0, characterId: 'max-cells' }, 2).room;
  room = roomConnection(room, 1, false, 6602)!;
  room = roomConnection(room, 1, true, 13201)!;
  expect(room.departed).toEqual([false, false]);
  expect(room.seats[1]).toBe('guest');
  room = roomConnection(room, 1, false, 13202)!;
  room = advanceFriendRoom(room, 23202);
  expect(roomConnection(room, 1, true, 23202)).toBeNull();
  expect(room.departed).toEqual([false, true]);
  const frozen = room.battle!.players[1];
  room = advanceFriendRoom(room, 33202);
  expect(room.battle!.players[1]).toEqual(frozen);
  expect(room.battle!.health).toEqual([1000, 1000]);
  room.battle!.health[1] = 20;
  const round = room.battle!.players[0];
  room = roomMessage(room, 0, { type: 'complete', sequence: 2, version: FRIEND_PROTOCOL_VERSION, battleId: 0, index: round.completions + round.timeouts, promptId: round.prompt.id }, 33402).room;
  room = advanceFriendRoom(room, 33403);
  expect(room.tally.score).toEqual([1, 0]);
  expect(advanceFriendRoom(room, 33404).tally.score).toEqual([1, 0]);
  expect(quitFriendRoom(room, 0, 33404).abandoned).toBe(true);
});

it('commits explicit quit without inventing a battle, cleans up both departures, and bounds reconnect attempts', async () => {
  const { roomConnection, quitFriendRoom, roomExpired } = await import('./battle-room');
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  room = quitFriendRoom(room, 1, 10);
  expect(room.battle).toBeNull();
  expect(room.tally.score).toEqual([0, 0]);
  expect(roomConnection(room, 1, true, 11)).toBeNull();
  room = quitFriendRoom(room, 0, 12);
  expect(roomExpired(room, 12)).toBe(true);
  room = createFriendRoom(0, 81, 'host');
  for (let attempt = 0; attempt < 6; attempt++) room = roomConnection(room, 0, true, attempt)!;
  expect(roomConnection(room, 0, true, 6)).toBeNull();
  expect(roomConnection(room, 0, true, 60006)).not.toBeNull();
});

it('persists a socket loss and schedules the exact grace boundary across Durable Object restoration', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { BattleRoom } = await import('./battle-object');
  vi.useFakeTimers(); vi.setSystemTime(1000);
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE battle_state(key TEXT PRIMARY KEY,value TEXT NOT NULL)');
  const initial = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  db.prepare('INSERT INTO battle_state VALUES(?,?)').run('room', JSON.stringify(initial));
  const send = vi.fn(); const setAlarm = vi.fn();
  const socket = { readyState: 3, close: vi.fn(), send: vi.fn(), deserializeAttachment: () => ({ side: 1 }) };
  const host = { readyState: 1, close: vi.fn(), send, deserializeAttachment: () => ({ side: 0 }) };
  const context = { storage: {
    sql: { exec: (sql: string, ...values: import('node:sqlite').SQLInputValue[]) => { const rows = db.prepare(sql).all(...values); return { toArray: () => rows }; } },
    setAlarm: async (at: number) => { setAlarm(at); }, deleteAll: async () => {},
  }, getWebSockets: () => [socket, host] } as unknown as ConstructorParameters<typeof BattleRoom>[0];
  try {
    await new BattleRoom(context).webSocketClose(socket as never, 1006);
    expect(setAlarm).toHaveBeenLastCalledWith(11000);
    expect(JSON.parse(send.mock.calls.at(-1)![0]).departed).toEqual([false, false]);
    vi.setSystemTime(11000);
    await new BattleRoom(context).alarm();
    expect(JSON.parse(send.mock.calls.at(-1)![0])).toMatchObject({ departed: [false, true], tally: { score: [0, 0] }, battle: null });
  } finally { db.close(); vi.useRealTimers(); }
});

it('detects a silent seat without a close event, then abandons authority errors without a forfeit', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { BattleRoom } = await import('./battle-object');
  vi.useFakeTimers(); vi.setSystemTime(1000);
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE battle_state(key TEXT PRIMARY KEY,value TEXT NOT NULL)');
  db.prepare('INSERT INTO battle_state VALUES(?,?)').run('room', JSON.stringify(joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')));
  const send = vi.fn();
  let guestHeartbeat: Date | null = null;
  const guest = { readyState: 1, close: vi.fn(), send: vi.fn(), deserializeAttachment: () => ({ side: 1, seenAt: 1000 }) };
  const host = { readyState: 1, close: vi.fn(), send, deserializeAttachment: () => ({ side: 0, seenAt: 1000 }) };
  const context = { storage: {
    sql: { exec: (sql: string, ...values: import('node:sqlite').SQLInputValue[]) => { const rows = db.prepare(sql).all(...values); return { toArray: () => rows }; } },
    setAlarm: async () => {}, deleteAll: async () => {},
  }, getWebSockets: () => [guest, host], getWebSocketAutoResponseTimestamp: (socket: unknown) => socket === host ? new Date(Date.now()) : guestHeartbeat } as unknown as ConstructorParameters<typeof BattleRoom>[0];
  try {
    vi.setSystemTime(13000); await new BattleRoom(context).alarm();
    expect(JSON.parse(send.mock.calls.at(-1)![0]).disconnectedAt).toEqual([null, 13000]);
    guestHeartbeat = new Date(20000);
    vi.setSystemTime(21000); await new BattleRoom(context).alarm();
    expect(JSON.parse(send.mock.calls.at(-1)![0])).toMatchObject({ disconnectedAt: [null, null], departed: [false, false], tally: { score: [0, 0] } });
    vi.setSystemTime(42000); await new BattleRoom(context).alarm();
    expect(JSON.parse(send.mock.calls.at(-1)![0])).toMatchObject({ departed: [false, true], tally: { score: [0, 0] } });
    await new BattleRoom(context).webSocketError(host as never);
    expect(JSON.parse(send.mock.calls.at(-1)![0])).toMatchObject({ abandoned: true, tally: { score: [0, 0] } });
  } finally { db.close(); vi.useRealTimers(); }
});

it('expires invitations exactly at three minutes without shortening a joined room lifetime', async () => {
  const { roomExpired, roomSnapshot } = await import('./battle-room');
  const waiting = createFriendRoom(1000, 81, 'host');
  expect(roomSnapshot(waiting, 0, 1000)).toMatchObject({ serverAt: 1000, invitationExpiresAt: 181000 });
  expect(joinFriendRoom(waiting, 180999, 'guest')).not.toBeNull();
  expect(joinFriendRoom(waiting, 181000, 'late')).toBeNull();
  expect(joinFriendRoom(waiting, 181001, 'late')).toBeNull();
  expect(roomExpired(waiting, 181000)).toBe(true);
  const joined = joinFriendRoom(waiting, 180999, 'guest')!;
  expect(roomExpired(joined, 181000)).toBe(false);
  expect(roomExpired(joined, 480998)).toBe(false);
  expect(roomExpired(joined, 480999)).toBe(true);
  expect(joinFriendRoom(waiting, 181001, 'retry-old-link')).toBeNull();
  expect(roomSnapshot(createFriendRoom(181001, 82, 'new-host'), 0, 181001).invitationExpiresAt).toBe(361001);
});

it('retires an invitation when its only seat leaves, including an elapsed reconnect grace', async () => {
  const { quitFriendRoom, roomConnection } = await import('./battle-room');
  const room = createFriendRoom(1000, 81, 'host');
  expect(joinFriendRoom(quitFriendRoom(room, 0, 2000), 2001, 'guest')).toBeNull();
  const lost = roomConnection(room, 0, false, 2000)!;
  expect(joinFriendRoom(lost, 11999, 'guest')).not.toBeNull();
  expect(joinFriendRoom(lost, 12000, 'guest')).toBeNull();
});

it('retires a waiting link through the host quit message and keeps it retired after restoration', async () => {
  const { createFriendSetup } = await import('../src/presentation/friend-battle');
  const { restoreFriendRoom } = await import('./battle-room');
  const room = createFriendRoom(1000, 81, 'host');
  const message = createFriendSetup().quit(roomSnapshot(room, 0, 1000));
  const cancelled = roomMessage(room, 0, message, 2000);
  expect(cancelled.accepted).toBe(true);
  expect(cancelled.room).toMatchObject({ abandoned: true, departed: [true, false], battle: null });
  expect(joinFriendRoom(cancelled.room, 2001, 'guest')).toBeNull();
  expect(joinFriendRoom(restoreFriendRoom(JSON.parse(JSON.stringify(cancelled.room)))!, 2002, 'guest')).toBeNull();
  expect(cancelled.room.tally.score).toEqual([0, 0]);
});

it('alarms at the invitation boundary, announces expiry and refuses the retired link', async () => {
  const { DatabaseSync } = await import('node:sqlite');
  const { BattleRoom } = await import('./battle-object');
  vi.useFakeTimers(); vi.setSystemTime(1000);
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE battle_state(key TEXT PRIMARY KEY,value TEXT NOT NULL)');
  db.prepare('INSERT INTO battle_state VALUES(?,?)').run('room', JSON.stringify(createFriendRoom(1000, 81, 'host')));
  const send = vi.fn(); const close = vi.fn(); const setAlarm = vi.fn();
  const host = { readyState: 1, send, close, deserializeAttachment: () => ({ side: 0, seenAt: 1000 }) };
  const context = { storage: {
    sql: { exec: (sql: string, ...values: import('node:sqlite').SQLInputValue[]) => ({ toArray: () => db.prepare(sql).all(...values) }) },
    setAlarm, deleteAll: async () => {},
  }, getWebSockets: () => [host], getWebSocketAutoResponseTimestamp: () => new Date(Date.now()) } as unknown as ConstructorParameters<typeof BattleRoom>[0];
  try {
    const object = new BattleRoom(context);
    vi.setSystemTime(180999); await object.alarm();
    expect(setAlarm).toHaveBeenLastCalledWith(181000);
    expect(JSON.parse(send.mock.calls.at(-1)![0]).phase).toBe('waiting');
    vi.setSystemTime(181000); await object.alarm();
    expect(JSON.parse(send.mock.calls.at(-1)![0])).toMatchObject({ phase: 'expired', invitationExpiresAt: 181000 });
    expect(close).toHaveBeenCalledWith(1001, 'Battle expired');
    expect((await object.fetch(new Request('https://game.example/internal/join', { method: 'POST' }))).status).toBe(410);
  } finally { db.close(); vi.useRealTimers(); }
});

it('shares default highlights, locks each seat once and reserves entrances before the full countdown', () => {
  let room = joinFriendRoom(createFriendRoom(0, 81, 'host'), 1, 'guest')!;
  expect(roomSnapshot(room, 0).characters).toEqual(['max-cells', 'rhea-decksheet']);
  const message = (type: 'configure' | 'ready', sequence: number, characterId = 'robocopy') => ({ type, sequence, characterId, version: FRIEND_PROTOCOL_VERSION, battleId: 0 });
  room = roomMessage(room, 1, message('configure', 1), 100).room;
  expect(roomSnapshot(room, 0).characters).toEqual(['max-cells', 'robocopy']);
  expect(roomMessage(room, 1, message('configure', 1, 'nia-array'), 110).accepted).toBe(false);
  room = roomMessage(room, 0, message('ready', 1), 200).room;
  expect(roomMessage(room, 0, message('configure', 2, 'nia-array'), 210).accepted).toBe(false);
  expect(roomMessage(room, 0, message('ready', 2), 220).accepted).toBe(false);
  room = roomMessage(room, 1, message('ready', 2), 1000).room;
  expect(roomSnapshot(room, 1).characters).toEqual(['robocopy', 'robocopy']);
  expect(roomSnapshot(room, 1).lockedAt).toEqual([200, 1000]);
  expect(room.startAt).toBe(7400);
  expect(advanceFriendRoom(room, 4400).battle!.countdownMs).toBe(3000);
  expect(advanceFriendRoom(room, 7399).battle!.phase).toBe('countdown');
  expect(advanceFriendRoom(room, 7400).battle!.phase).toBe('playing');
});
