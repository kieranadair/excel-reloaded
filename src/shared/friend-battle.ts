import type { BattleSeries, SeriesFormat } from '../game/battle-series';
import type { BattleState, BattleSide } from '../game/battle';
import type { GamePrompt } from '../game/types';
import type { CharacterId } from '../presentation/character';

export type FriendMessage =
  | ({ type: 'ready' } | { type: 'configure' } | { type: 'format' }) & { sequence: number; version: string; battleId: number; characterId: CharacterId; bestOf: SeriesFormat }
  | { type: 'quit'; sequence: number; version: string; battleId: number }
  | { type: 'complete' | 'miss'; sequence: number; version: string; battleId: number; index: number; promptId: string };
export interface FriendSnapshot {
  series: BattleSeries; format: SeriesFormat;
  disconnectedAt: [number | null, number | null]; departed: [boolean, boolean];
  forfeit: BattleSide | null; abandoned: boolean;
  type: 'snapshot'; revision: number; serverAt: number; startAt: number | null;
  phase: 'waiting' | 'countdown' | 'playing' | 'finished' | 'expired';
  side: BattleSide; acknowledged: number;
  characters: [CharacterId | null, CharacterId | null];
  ready: [boolean, boolean]; joined: boolean;
  version: string; firstPrompt: number; prompts: GamePrompt[];
  battle: Omit<BattleState, 'promptAt'> | null;
}
export const friendLimits = {
  invitationMs: 30 * 60_000, idleMs: 5 * 60_000, maxLifetimeMs: 4 * 60 * 60_000,
  messageBytes: 1024, maxSequence: 100_000, messagesPerSecond: 12,
  minimumCompletionMs: 100, reconnectMs: 10_000, silenceMs: 12_000, socketAttemptsPerMinute: 6, socketAttemptsPerRoom: 60,
};
export interface FriendBattleChannel {
  initial: BattleState;
  rivalId: CharacterId;
  reduce(state: BattleState, event: import('../game/battle').BattleEvent): BattleState;
  subscribe(receive: (state: BattleState) => void): () => void;
}
