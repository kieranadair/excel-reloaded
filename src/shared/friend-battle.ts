import type { BattleTally } from '../game/battle-tally';
import { BATTLE_SCHEDULE_VERSION } from '../game/battle-schedule';
import type { BattleState, BattleSide } from '../game/battle';
import type { GamePrompt } from '../game/types';
import type { CharacterId } from '../presentation/character';

export const FRIEND_PROTOCOL_VERSION = `friend-5:${BATTLE_SCHEDULE_VERSION}`;

export type FriendMessage =
  | ({ type: 'ready' } | { type: 'configure' }) & { sequence: number; version: string; battleId: number; characterId: CharacterId }
  | { type: 'quit'; sequence: number; version: string; battleId: number }
  | { type: 'complete' | 'miss'; sequence: number; version: string; battleId: number; index: number; promptId: string };
export interface FriendSnapshot {
  tally: BattleTally;
  disconnectedAt: [number | null, number | null]; departed: [boolean, boolean];
  abandoned: boolean;
  type: 'snapshot'; revision: number; serverAt: number; invitationExpiresAt: number; startAt: number | null;
  phase: 'waiting' | 'countdown' | 'playing' | 'finished' | 'expired';
  side: BattleSide; acknowledged: number;
  characters: [CharacterId | null, CharacterId | null];
  lockedAt: [number | null, number | null];
  ready: [boolean, boolean]; joined: boolean;
  version: string; firstPrompt: number; prompts: GamePrompt[];
  battle: Omit<BattleState, 'promptAt'> | null;
}
export const friendLimits = {
  invitationMs: 3 * 60_000, idleMs: 5 * 60_000, maxLifetimeMs: 4 * 60 * 60_000,
  messageBytes: 1024, maxSequence: 100_000, messagesPerSecond: 12,
  minimumCompletionMs: 100, reconnectMs: 10_000, silenceMs: 12_000, socketAttemptsPerMinute: 6, socketAttemptsPerRoom: 60,
};
export interface FriendBattleChannel {
  initial: BattleState;
  rivalId: CharacterId;
  reduce(state: BattleState, event: import('../game/battle').BattleEvent): BattleState;
  subscribe(receive: (state: BattleState) => void): () => void;
}
