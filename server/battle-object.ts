import { seriesFormats, type SeriesFormat } from '../src/game/battle-series';
import type { DurableObjectState, WebSocketRequestResponsePair as WorkerAutoPair, WebSocket as WorkerSocket, WebSocketPair as WorkerPair } from '@cloudflare/workers-types';
declare const WebSocketPair: typeof WorkerPair;
declare const WebSocketRequestResponsePair: typeof WorkerAutoPair;
import { advanceFriendRoom, createFriendRoom, joinFriendRoom, restoreFriendRoom, roomExpired, roomMessage, roomSnapshot, roomConnection, type FriendRoom } from './battle-room';
import { friendResponse } from './friend-battle';
import { friendLimits } from '../src/shared/friend-battle';
import type { BattleSide } from '../src/game/battle';

type SeatSocket = WebSocket & { serializeAttachment(value: unknown): void; deserializeAttachment(): { side: BattleSide; seenAt?: number; retired?: boolean } };
const token = () => [...crypto.getRandomValues(new Uint8Array(32))].map(value => value.toString(16).padStart(2, '0')).join('');

export class BattleRoom {
  private room: FriendRoom | null = null;
  constructor(private ctx: DurableObjectState) {
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS battle_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
    if (typeof WebSocketRequestResponsePair !== 'undefined') ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping', 'pong'));
    const stored = this.read<FriendRoom>('room');
    this.room = stored ? restoreFriendRoom(stored) : null;
  }
  private read<T>(key: string): T | null {
    const row = this.ctx.storage.sql.exec<{ value: string }>('SELECT value FROM battle_state WHERE key = ?', key).toArray()[0];
    return row ? JSON.parse(row.value) as T : null;
  }
  private write(key: string, value: unknown) {
    this.ctx.storage.sql.exec('INSERT INTO battle_state(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value', key, JSON.stringify(value));
  }
  private async save() {
    if (!this.room) return;
    this.write('room', this.room);
    const now = Date.now();
    const battle = this.room.battle;
    const boundary = battle?.phase === 'playing' && battle.health.some(health => health === 0) ? now + 1 : !battle ? this.room.createdAt + friendLimits.invitationMs
      : battle.phase === 'countdown' ? now + battle.countdownMs
      : battle.phase === 'playing' ? now + Math.min(...battle.players.map((round, side) => battle.frozen[side] ? Infinity : round.phase === 'success' ? round.successRemainingMs : round.promptRemainingMs))
      : this.room.updatedAt + friendLimits.idleMs;
    const reconnectDeadline = Math.min(...this.room.disconnectedAt.map((at, side) => at === null || this.room!.departed[side] ? Infinity : at + friendLimits.reconnectMs));
    const silenceDeadline = Math.min(...this.ctx.getWebSockets().map(workerSocket => {
      const socket = workerSocket as unknown as SeatSocket;
      const seat = socket.deserializeAttachment();
      if (seat.retired || this.room!.departed[seat.side] || this.room!.disconnectedAt[seat.side] !== null) return Infinity;
      return Math.max(seat.seenAt ?? now, this.ctx.getWebSocketAutoResponseTimestamp?.(workerSocket)?.getTime() ?? 0) + friendLimits.silenceMs;
    }));
    const expiry = Math.min(this.room.createdAt + friendLimits.maxLifetimeMs, battle ? this.room.updatedAt + friendLimits.idleMs : Infinity);
    await this.ctx.storage.setAlarm(Math.max(now + 1, Math.min(this.room.abandoned ? now : Infinity, reconnectDeadline, silenceDeadline, boundary, expiry)));
  }
  private checkLiveness(now: number) {
    if (!this.room) return;
    for (const workerSocket of this.ctx.getWebSockets()) {
      const seat = (workerSocket as unknown as SeatSocket).deserializeAttachment();
      if (seat.retired || this.room.departed[seat.side]) continue;
      const seenAt = Math.max(seat.seenAt ?? now, this.ctx.getWebSocketAutoResponseTimestamp?.(workerSocket)?.getTime() ?? 0);
      const lostAt = this.room.disconnectedAt[seat.side];
      if (lostAt !== null) {
        if (seenAt <= lostAt || seenAt >= lostAt + friendLimits.reconnectMs) continue;
        const disconnectedAt: FriendRoom['disconnectedAt'] = [...this.room.disconnectedAt];
        disconnectedAt[seat.side] = null;
        this.room = { ...this.room, disconnectedAt, updatedAt: seenAt, revision: this.room.revision + 1 };
      }
      if (now >= seenAt + friendLimits.silenceMs) this.room = roomConnection(this.room, seat.side, false, seenAt + friendLimits.silenceMs) ?? this.room;
    }
  }
  private async abort() {
    if (!this.room || this.room.abandoned) return;
    this.room = { ...this.room, abandoned: true, forfeit: null, ready: [false, false], revision: this.room.revision + 1 };
    await this.save(); this.broadcast();
    for (const socket of this.ctx.getWebSockets()) socket.close(1011, 'Battle unavailable');
  }
  private broadcast() {
    if (!this.room) return;
    for (const socket of this.ctx.getWebSockets()) {
      if (socket.readyState !== 1 || (socket as unknown as SeatSocket).deserializeAttachment().retired) continue;
      try { socket.send(JSON.stringify(roomSnapshot(this.room, (socket as unknown as SeatSocket).deserializeAttachment().side, Date.now()))); }
      catch { socket.close(1011, 'Battle unavailable'); }
    }
  }
  private async admit(request: Request) {
    const access = new URL(request.url).pathname === '/internal/access';
    const now = Date.now();
    const day = Math.floor(now / 86_400_000);
    let bucket = this.read<{ day: number; count: number; access: number; salt: string }>('admission');
    if (!bucket || bucket.day !== day) {
      this.ctx.storage.sql.exec('DELETE FROM battle_state');
      bucket = { day, count: 0, access: 0, salt: token() };
      this.write('admission', bucket);
    }
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${bucket.salt}:${request.headers.get('CF-Connecting-IP')}`));
    const key = (access ? 'access:' : 'create:') + [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
    const admitted = this.ctx.storage.transactionSync(() => {
      const current = this.read<typeof bucket>('admission')!;
      const recent = this.read<number[]>(key) ?? [];
      const hour = recent.filter(time => now - time < 3_600_000);
      const minuteCount = hour.filter(time => now - time < 60_000).length;
      const dailyCount = access ? current.access ?? 0 : current.count;
      const exhausted = dailyCount >= (access ? 4096 : 128) || hour.length >= (access ? 240 : 32) || minuteCount >= (access ? 20 : 4);
      if (exhausted) return false;
      this.write('admission', { ...current, count: current.count + Number(!access), access: (current.access ?? 0) + Number(access) });
      this.write(key, [...hour, now]);
      return true;
    });
    await this.ctx.storage.setAlarm((day + 1) * 86_400_000);
    return admitted ? new Response(null, { status: 204 }) : friendResponse('BATTLE_CAPACITY', 429);
  }
  async fetch(request: Request): Promise<Response> {
    const action = new URL(request.url).pathname;
    if (action === '/internal/admit' || action === '/internal/access') return this.admit(request);
    if (action === '/internal/create' && !this.room) {
      const bestOf = Number(new URL(request.url).searchParams.get('bestOf') ?? 3);
      if (!seriesFormats.includes(bestOf as SeriesFormat)) return friendResponse('BATTLE_REQUEST', 400);
      const capability = token();
      this.room = createFriendRoom(Date.now(), crypto.getRandomValues(new Uint32Array(1))[0], capability, bestOf as SeriesFormat);
      await this.save();
      return Response.json({ capability }, { headers: { 'Cache-Control': 'no-store' } });
    }
    this.checkLiveness(Date.now());
    if (!this.room || roomExpired(this.room, Date.now())) return friendResponse('BATTLE_EXPIRED', 410);
    if (action === '/internal/join') {
      const capability = token();
      const joined = joinFriendRoom(this.room, Date.now(), capability);
      if (!joined) return friendResponse('BATTLE_FULL', 409);
      this.room = joined;
      await this.save(); this.broadcast();
      return Response.json({ capability }, { headers: { 'Cache-Control': 'no-store' } });
    }
    if (action !== '/internal/socket') return friendResponse('BATTLE_REQUEST', 400);
    const protocols = request.headers.get('Sec-WebSocket-Protocol')?.split(',').map(value => value.trim()) ?? [];
    const capability = protocols.find(value => /^seat\.[a-f0-9]{64}$/.test(value))?.slice(5);
    const side = this.room.seats.findIndex(value => value !== null && value === capability);
    if (!protocols.includes('excel-reloaded') || side < 0) return friendResponse('BATTLE_SEAT', 403);
    const connected = roomConnection(this.room, side as BattleSide, true, Date.now());
    if (!connected) return friendResponse('BATTLE_SEAT_UNAVAILABLE', 410);
    this.room = connected;
    for (const old of this.ctx.getWebSockets()) {
      const seat = (old as unknown as SeatSocket).deserializeAttachment();
      if (seat.side === side) {
        (old as unknown as SeatSocket).serializeAttachment({ ...seat, retired: true });
        old.close(1000, 'Seat restored');
      }
    }
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ side, seenAt: Date.now() });
    this.room = advanceFriendRoom(this.room, Date.now());
    await this.save();
    this.broadcast();
    return new Response(null, { status: 101, webSocket: pair[0], headers: { 'Sec-WebSocket-Protocol': 'excel-reloaded' } } as ResponseInit);
  }
  async webSocketMessage(workerSocket: WorkerSocket, message: string | ArrayBuffer) {
    const socket = workerSocket as unknown as SeatSocket;
    const seat = socket.deserializeAttachment();
    if (seat.retired) return;
    socket.serializeAttachment({ ...seat, seenAt: Date.now() });
    this.checkLiveness(Date.now());
    if (!this.room || typeof message !== 'string' || new TextEncoder().encode(message).length > friendLimits.messageBytes) { socket.close(1009, 'Message too large'); return; }
    let body: unknown;
    try { body = JSON.parse(message); } catch { socket.close(1008, 'Invalid message'); return; }
    const next = roomMessage(this.room, socket.deserializeAttachment().side, body, Date.now());
    this.room = next.room;
    await this.save();
    if (!next.accepted) {
      socket.send(JSON.stringify({ type: 'rejected', acknowledged: this.room.sequences[socket.deserializeAttachment().side] }));
      socket.close(1008, 'Progress rejected');
    }
    this.broadcast();
  }
  async webSocketClose(socket: WorkerSocket, code: number) {
    if ((socket as unknown as SeatSocket).deserializeAttachment().retired) return;
    if (code !== 1006) socket.close(code, 'Battle connection closed');
    if (code === 1011) { await this.abort(); return; }
    if (!this.room) return;
    const side = (socket as unknown as SeatSocket).deserializeAttachment().side;
    if (this.ctx.getWebSockets().some(other => other !== socket && other.readyState === 1 && (other as unknown as SeatSocket).deserializeAttachment().side === side)) return;
    this.room = roomConnection(this.room, side, false, Date.now()) ?? this.room;
    await this.save(); this.broadcast();
  }
  async webSocketError(socket: WorkerSocket) {
    if ((socket as unknown as SeatSocket).deserializeAttachment().retired) return;
    await this.abort();
  }
  async alarm() {
    this.checkLiveness(Date.now());
    if (!this.room || roomExpired(this.room, Date.now())) {
      for (const socket of this.ctx.getWebSockets()) socket.close(1001, 'Battle expired');
      this.room = null; this.ctx.storage.sql.exec('DELETE FROM battle_state'); await this.ctx.storage.deleteAll(); return;
    }
    this.room = advanceFriendRoom(this.room, Date.now());
    await this.save(); this.broadcast();
  }
}
