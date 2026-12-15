import { seriesFormats, type SeriesFormat } from '../src/game/battle-series';
import type { DurableObjectState, WebSocket as WorkerSocket, WebSocketPair as WorkerPair } from '@cloudflare/workers-types';
declare const WebSocketPair: typeof WorkerPair;
import { advanceFriendRoom, createFriendRoom, joinFriendRoom, restoreFriendRoom, roomExpired, roomMessage, roomSnapshot, type FriendRoom } from './battle-room';
import { friendResponse } from './friend-battle';
import { friendLimits } from '../src/shared/friend-battle';
import type { BattleSide } from '../src/game/battle';

type SeatSocket = WebSocket & { serializeAttachment(value: unknown): void; deserializeAttachment(): { side: BattleSide } };
const token = () => [...crypto.getRandomValues(new Uint8Array(32))].map(value => value.toString(16).padStart(2, '0')).join('');

export class BattleRoom {
  private room: FriendRoom | null = null;
  constructor(private ctx: DurableObjectState) {
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS battle_state (key TEXT PRIMARY KEY, value TEXT NOT NULL)');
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
      : battle.phase === 'playing' ? now + Math.min(...battle.players.map(round => round.phase === 'success' ? round.successRemainingMs : round.promptRemainingMs))
      : this.room.updatedAt + friendLimits.idleMs;
    await this.ctx.storage.setAlarm(Math.max(now + 1, Math.min(boundary, this.room.createdAt + friendLimits.maxLifetimeMs, battle ? this.room.updatedAt + friendLimits.idleMs : Infinity)));
  }
  private broadcast() {
    if (!this.room) return;
    for (const socket of this.ctx.getWebSockets()) {
      try { socket.send(JSON.stringify(roomSnapshot(this.room, (socket as unknown as SeatSocket).deserializeAttachment().side, Date.now()))); }
      catch { socket.close(1011, 'Battle unavailable'); }
    }
  }
  private async admit(request: Request) {
    const now = Date.now();
    const day = Math.floor(now / 86_400_000);
    let bucket = this.read<{ day: number; count: number; salt: string }>('admission');
    if (!bucket || bucket.day !== day) {
      this.ctx.storage.sql.exec('DELETE FROM battle_state');
      bucket = { day, count: 0, salt: token() };
      this.write('admission', bucket);
    }
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${bucket.salt}:${request.headers.get('CF-Connecting-IP')}`));
    const key = [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
    const admitted = this.ctx.storage.transactionSync(() => {
      const current = this.read<typeof bucket>('admission')!;
      const recent = this.read<number[]>(key) ?? [];
      const hour = recent.filter(time => now - time < 3_600_000);
      if (current.count >= 128 || hour.length >= 32 || hour.filter(time => now - time < 60_000).length >= 4) return false;
      this.write('admission', { ...current, count: current.count + 1 });
      this.write(key, [...hour, now]);
      return true;
    });
    await this.ctx.storage.setAlarm((day + 1) * 86_400_000);
    return admitted ? new Response(null, { status: 204 }) : friendResponse('BATTLE_CAPACITY', 429);
  }
  async fetch(request: Request): Promise<Response> {
    const action = new URL(request.url).pathname;
    if (action === '/internal/admit') return this.admit(request);
    if (action === '/internal/create' && !this.room) {
      const bestOf = Number(new URL(request.url).searchParams.get('bestOf') ?? 3);
      if (!seriesFormats.includes(bestOf as SeriesFormat)) return friendResponse('BATTLE_REQUEST', 400);
      const capability = token();
      this.room = createFriendRoom(Date.now(), crypto.getRandomValues(new Uint32Array(1))[0], capability, bestOf as SeriesFormat);
      await this.save();
      return Response.json({ capability }, { headers: { 'Cache-Control': 'no-store' } });
    }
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
    if (this.ctx.getWebSockets().some(socket => (socket as unknown as SeatSocket).deserializeAttachment().side === side)) return friendResponse('BATTLE_SEAT_BUSY', 409);
    const pair = new WebSocketPair();
    this.ctx.acceptWebSocket(pair[1]);
    pair[1].serializeAttachment({ side });
    this.room = advanceFriendRoom(this.room, Date.now());
    await this.save();
    pair[1].send(JSON.stringify(roomSnapshot(this.room, side as BattleSide, Date.now())));
    return new Response(null, { status: 101, webSocket: pair[0], headers: { 'Sec-WebSocket-Protocol': 'excel-reloaded' } } as ResponseInit);
  }
  async webSocketMessage(workerSocket: WorkerSocket, message: string | ArrayBuffer) {
    const socket = workerSocket as unknown as SeatSocket;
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
  webSocketClose(socket: WorkerSocket, code: number) {
    if (code !== 1006) socket.close(code, 'Battle connection closed');
  }
  webSocketError(socket: WorkerSocket) { socket.close(1011, 'Battle unavailable'); }
  async alarm() {
    if (!this.room || roomExpired(this.room, Date.now())) {
      for (const socket of this.ctx.getWebSockets()) socket.close(1001, 'Battle expired');
      this.room = null; this.ctx.storage.sql.exec('DELETE FROM battle_state'); await this.ctx.storage.deleteAll(); return;
    }
    this.room = advanceFriendRoom(this.room, Date.now());
    await this.save(); this.broadcast();
  }
}
