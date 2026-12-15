import { createBattleSeries, finishSeriesBattle, nextSeriesBattle, seriesFormats, type BattleSeries, type SeriesFormat } from '../src/game/battle-series';
import { battleClaims, battlePosition, battleReducer, createBattle, type BattleState, type BattleSide } from '../src/game/battle';
import { BATTLE_SCHEDULE_VERSION, createBattleSchedule } from '../src/game/battle-schedule';
import { characterIds, type CharacterId } from '../src/game/character-selection';
import { friendLimits, type FriendMessage, type FriendSnapshot } from '../src/shared/friend-battle';

export interface FriendRoom {
  series: BattleSeries; format: SeriesFormat;
  disconnectedAt: [number | null, number | null]; departed: [boolean, boolean];
  forfeit: BattleSide | null; abandoned: boolean;
  socketAttempts: [number[], number[]]; socketTotals: [number, number];
  seed: number; createdAt: number; updatedAt: number; clockAt: number;
  startAt: number | null; revision: number;
  seats: [string, string | null]; sequences: [number, number];
  characters: [CharacterId | null, CharacterId | null]; ready: [boolean, boolean];
  battle: BattleState | null;
  traffic: [{ second: number; count: number }, { second: number; count: number }];
}
export function createFriendRoom(now: number, seed: number, host: string, format: SeriesFormat = 3): FriendRoom {
  return { disconnectedAt: [null, null], departed: [false, false], forfeit: null, abandoned: false, socketAttempts: [[], []], socketTotals: [0, 0], series: createBattleSeries(format), format, seed, createdAt: now, updatedAt: now, clockAt: now, startAt: null, revision: 0,
    seats: [host, null], sequences: [0, 0], characters: [null, null], ready: [false, false], battle: null,
    traffic: [{ second: 0, count: 0 }, { second: 0, count: 0 }] };
}
export function roomExpired(room: FriendRoom, now: number) {
  return room.abandoned || now - room.createdAt >= friendLimits.maxLifetimeMs || (room.startAt === null
    ? now - room.createdAt >= friendLimits.invitationMs : now - room.updatedAt >= friendLimits.idleMs);
}
export function joinFriendRoom(room: FriendRoom, now: number, guest: string): FriendRoom | null {
  if (room.seats[1] || roomExpired(room, now)) return null;
  return { ...room, seats: [room.seats[0], guest], updatedAt: now, revision: room.revision + 1 };
}
export function restoreFriendRoom(room: FriendRoom): FriendRoom {
  room = { ...createFriendRoom(room.createdAt, room.seed, room.seats[0]), ...room, series: room.series ?? createBattleSeries(), format: room.format ?? 3 };
  if (!room.battle) return room;
  const base = createBattle({ seed: room.seed, computer: false });
  return { ...room, battle: { ...room.battle, frozen: room.battle.frozen ?? [false, false], promptAt: base.promptAt,
    players: room.battle.players.map(round => ({ ...round, options: base.players[0].options })) as BattleState['players'] } };
}
function advanceCombat(room: FriendRoom, now: number): FriendRoom {
  if (!room.battle || now <= room.clockAt) return room;
  const battle = battleReducer(battleClaims(room.battle, 0, []), { type: 'tick', elapsedMs: now - room.clockAt });
  const finished = battle.phase === 'finished' && !room.series.settled;
  return { ...room, clockAt: now, revision: room.revision + 1, battle,
    series: finished ? finishSeriesBattle(room.series, battle.winner) : room.series,
    ready: finished ? [false, false] : room.ready };
}
function commitDeparture(room: FriendRoom, side: BattleSide): FriendRoom {
  const departed: FriendRoom['departed'] = [...room.departed];
  departed[side] = true;
  const abandoned = departed.every(Boolean);
  return { ...room, departed, abandoned, forfeit: abandoned ? null : room.forfeit,
    ready: [false, false], revision: room.revision + 1,
    battle: room.battle ? { ...room.battle, frozen: [...departed] } : null };
}
function settleForfeit(room: FriendRoom): FriendRoom {
  if (room.abandoned || !room.departed.some(Boolean) || room.battle && room.battle.phase !== 'finished') return room;
  return { ...room, forfeit: room.departed[0] ? 1 : 0 };
}
export function advanceFriendRoom(room: FriendRoom, now: number): FriendRoom {
  if (roomExpired(room, now)) return room;
  const deadlines = room.disconnectedAt.flatMap((at, side) => at === null || room.departed[side] ? [] : [{ at: at + friendLimits.reconnectMs, side: side as BattleSide }]).sort((a, b) => a.at - b.at);
  for (const deadline of deadlines) {
    if (deadline.at > now) break;
    room = advanceCombat(room, deadline.at);
    room = commitDeparture(room, deadline.side);
  }
  return settleForfeit(advanceCombat(room, now));
}
export function quitFriendRoom(room: FriendRoom, side: BattleSide, now: number): FriendRoom {
  return settleForfeit(commitDeparture(advanceFriendRoom(room, now), side));
}
export function roomConnection(room: FriendRoom, side: BattleSide, connected: boolean, now: number): FriendRoom | null {
  room = advanceFriendRoom(room, now);
  if (roomExpired(room, now) || room.departed[side] || !room.seats[side]) return null;
  const disconnectedAt: FriendRoom['disconnectedAt'] = [...room.disconnectedAt];
  const socketAttempts: FriendRoom['socketAttempts'] = [...room.socketAttempts];
  const socketTotals: FriendRoom['socketTotals'] = [...room.socketTotals];
  if (connected) {
    const recent = socketAttempts[side].filter(at => now - at < 60_000);
    if (recent.length >= friendLimits.socketAttemptsPerMinute || socketTotals[side] >= friendLimits.socketAttemptsPerRoom) return null;
    socketAttempts[side] = [...recent, now]; socketTotals[side]++;
    disconnectedAt[side] = null;
  } else disconnectedAt[side] ??= now;
  return { ...room, disconnectedAt, socketAttempts, socketTotals, updatedAt: now, revision: room.revision + 1 };
}
function validMessage(value: unknown): value is FriendMessage {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const message = value as Record<string, unknown>;
  if (!Number.isSafeInteger(message.sequence) || Number(message.sequence) <= 0 || Number(message.sequence) > friendLimits.maxSequence
    || message.version !== BATTLE_SCHEDULE_VERSION || !Number.isSafeInteger(message.battleId) || Number(message.battleId) < 0) return false;
  if (message.type === 'quit') return Object.keys(message).length === 4;
  if (message.type === 'ready' || message.type === 'configure' || message.type === 'format') return Object.keys(message).length === 6 && characterIds.includes(message.characterId as CharacterId) && seriesFormats.includes(message.bestOf as SeriesFormat);
  return (message.type === 'complete' || message.type === 'miss') && Object.keys(message).length === 6
    && Number.isSafeInteger(message.index) && Number(message.index) >= 0 && typeof message.promptId === 'string' && message.promptId.length <= 120;
}
export function roomMessage(room: FriendRoom, side: BattleSide, value: unknown, now: number): { room: FriendRoom; accepted: boolean } {
  if (!room.seats[side] || room.departed[side] || roomExpired(room, now) || !validMessage(value)) return { room, accepted: false };
  const message = value;
  const traffic = room.traffic.map(item => ({ ...item })) as FriendRoom['traffic'];
  if (traffic[side].second !== Math.floor(now / 1000)) traffic[side] = { second: Math.floor(now / 1000), count: 0 };
  traffic[side].count++;
  room = { ...room, traffic };
  if (traffic[side].count > friendLimits.messagesPerSecond || message.sequence !== room.sequences[side] + 1) return { room, accepted: false };
  let next = advanceFriendRoom(room, now);
  if (message.battleId !== next.series.battleId) return { room: next, accepted: false };
  if (next.departed[side] || next.forfeit !== null && message.type !== 'quit') return { room: next, accepted: false };
  if (message.type === 'quit') {
    next = quitFriendRoom(next, side, now);
  } else if (message.type === 'ready' || message.type === 'configure' || message.type === 'format') {
    if (next.departed.some(Boolean)) return { room: next, accepted: false };
    if (next.battle && next.battle.phase !== 'finished' || message.type === 'ready' && !next.seats[1]) return { room: next, accepted: false };
    next = { ...next, characters: [...next.characters], ready: [...next.ready] };
    if (message.type === 'format') {
      if (side !== 0 || next.battle && next.series.winner === null) return { room: next, accepted: false };
      if (message.bestOf !== next.format) next.ready = [false, false];
      next.format = message.bestOf;
    }
    next.characters[side] = message.characterId;
    next.ready[side] = message.type === 'ready' && message.bestOf === next.format && next.disconnectedAt.every(at => at === null);
    if (next.ready.every(Boolean)) {
      const series = next.battle ? nextSeriesBattle(next.series, next.format) : createBattleSeries(next.format);
      const seed = next.battle ? (Math.imul(next.seed, 1664525) + 1013904223) >>> 0 : next.seed;
      next = { ...next, series, seed, startAt: now + 3000, clockAt: now, battle: createBattle({ seed, computer: false }) };
    }
  } else {
    const battle = next.battle;
    const round = battle?.players[side];
    if (!battle || battle.phase !== 'playing' || !round || round.phase !== 'playing'
      || message.index !== battlePosition(round) || message.promptId !== round.prompt.id
      || message.type === 'complete' && round.prompt.deadlineMs - round.promptRemainingMs < friendLimits.minimumCompletionMs) return { room: next, accepted: false };
    next = { ...next, battle: battleClaims(battle, 0, [{ side, kind: message.type }], false) };
  }
  const sequences: FriendRoom['sequences'] = [...next.sequences];
  sequences[side] = message.sequence;
  return { room: { ...next, sequences, updatedAt: now, clockAt: now, revision: next.revision + 1 }, accepted: true };
}
export function roomSnapshot(room: FriendRoom, side: BattleSide, now = room.clockAt): FriendSnapshot {
  const firstPrompt = Math.max(0, (room.battle ? battlePosition(room.battle.players[side]) : 0) - 3);
  const schedule = createBattleSchedule(room.seed);
  const { promptAt: _promptAt, ...battle } = room.battle ?? createBattle({ seed: room.seed, computer: false });
  return { disconnectedAt: room.disconnectedAt, departed: room.departed, forfeit: room.forfeit, abandoned: room.abandoned, series: room.series, format: room.format, type: 'snapshot', revision: room.revision, serverAt: now, startAt: room.startAt,
    phase: roomExpired(room, now) ? 'expired' : room.battle?.phase ?? 'waiting', side,
    acknowledged: room.sequences[side], characters: room.characters, ready: room.ready, joined: Boolean(room.seats[1]),
    version: BATTLE_SCHEDULE_VERSION, firstPrompt,
    prompts: Array.from({ length: 32 }, (_, index) => schedule.at(firstPrompt + index)), battle: room.battle ? battle : null };
}
