import { seriesFormats, type SeriesFormat } from './battle-series';
import { emptySoloHistory, recordSoloResult, type SoloHistory } from './solo-history';
import { characterIds, characterColumns, type CharacterId } from './character-selection';
import { CHARACTER_ENTRANCE_MS } from './round-config';
import { RESULTS_REVEAL_MS } from './results';
import { createRound, roundReducer } from './round';
import type { RoundEvent, RoundOptions, RoundState } from './types';

export type SessionEvent = RoundEvent | { type: 'publishedScore'; heldCodes?: string[] } | { type: 'qualificationSkipped'; heldCodes: string[] } | { type: 'focus' } | { type: 'leaveBattle'; selection: boolean } | { type: 'friendAvailable'; enabled: boolean; invitation?: boolean };

export const homeOptions = ['single', 'multiplayer', 'hall-of-fame'] as const;

export interface ArcadeSession {
  hallOfFameOrigin: 'title' | 'round';
  homeOption: typeof homeOptions[number];
  entranceElapsedMs: number;
  screen: 'entrance' | 'hall-of-fame' | 'title' | 'selection' | 'round' | 'battle-options' | 'battle-format' | 'battle' | 'friend-battle';
  friendAvailable: boolean;
  bestOf: SeriesFormat;
  opponent: 'computer' | 'friend';
  mode: 'single' | 'multiplayer';
  characterId: CharacterId;
  heldCodes: string[];
  resultsElapsedMs: number;
  resultsHistoryExpanded: boolean;
  visible: boolean;
  round: RoundState;
  roundId: string;
  history: SoloHistory;
}

let localRoundSequence = 0;

export function createSession(options: RoundOptions = {}, history: SoloHistory = emptySoloHistory()): ArcadeSession {
  return { screen: 'title', entranceElapsedMs: 0, hallOfFameOrigin: 'title', homeOption: 'single', friendAvailable: false, bestOf: 3, opponent: 'computer', mode: 'single', roundId: '', history, characterId: 'max-cells', resultsElapsedMs: 0, resultsHistoryExpanded: false, visible: true, heldCodes: [], round: createRound(options) };
}

export function sessionReducer(session: ArcadeSession, event: SessionEvent): ArcadeSession {
  if (event.type === 'publishedScore') return session.screen === 'round' && session.round.phase === 'results'
    ? { ...session, screen: 'hall-of-fame', hallOfFameOrigin: 'round', heldCodes: [...new Set([...session.heldCodes, ...(event.heldCodes ?? [])])] } : session;
  if (event.type === 'qualificationSkipped') return session.screen === 'round' && session.round.phase === 'results'
    ? { ...session, heldCodes: [...new Set([...session.heldCodes, ...event.heldCodes])] } : session;
  if (event.type === 'friendAvailable') return { ...session, friendAvailable: event.enabled, ...(event.invitation && event.enabled ? { screen: 'friend-battle' as const, mode: 'multiplayer' as const, opponent: 'friend' as const } : {}) };
  if (event.type === 'leaveBattle') return { ...session, screen: event.selection ? 'selection' : 'title', heldCodes: [] };
  if (event.type === 'focus') return session.visible ? session : { ...session, visible: true };
  if (event.type === 'blur') return { ...session, visible: false, heldCodes: [], round: roundReducer(session.round, event) };
  if (event.type === 'keyUp') {
    return { ...session, heldCodes: session.heldCodes.filter(code => code !== event.code),
      round: roundReducer(session.round, event) };
  }
  if (event.type === 'keyDown') {
    if (!session.visible) return session;
    const heldCodes = [...new Set([...session.heldCodes, event.code])];
    if (event.repeat || event.isComposing || session.heldCodes.includes(event.code)) return { ...session, heldCodes };
    if (session.screen === 'entrance') return { ...session, heldCodes };
    if (session.screen === 'battle' || session.screen === 'friend-battle') return session;
    if (session.screen === 'battle-options') {
      const opponent = ['ArrowDown', 'ArrowRight'].includes(event.code) ? 'friend' : ['ArrowUp', 'ArrowLeft'].includes(event.code) ? 'computer' : session.opponent;
      return { ...session, opponent, heldCodes, screen: event.code === 'Escape' ? 'title' : event.code === 'Enter' && (opponent === 'computer' || session.friendAvailable) ? 'battle-format' : 'battle-options' };
    }
    if (session.screen === 'battle-format') {
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.code) ? 1 : ['ArrowLeft', 'ArrowUp'].includes(event.code) ? -1 : 0;
      const bestOf = seriesFormats[(seriesFormats.indexOf(session.bestOf) + direction + seriesFormats.length) % seriesFormats.length];
      return { ...session, bestOf, heldCodes, screen: event.code === 'Escape' ? 'battle-options' : event.code === 'Enter' ? session.opponent === 'computer' ? 'selection' : 'friend-battle' : 'battle-format' };
    }
    if (session.screen === 'hall-of-fame') return { ...session, heldCodes, screen: event.code === 'Escape' ? session.hallOfFameOrigin : 'hall-of-fame' };
    if (session.screen === 'title') {
      const direction = ['ArrowDown', 'ArrowRight'].includes(event.code) ? 1 : ['ArrowUp', 'ArrowLeft'].includes(event.code) ? -1 : 0;
      const homeOption = homeOptions[(homeOptions.indexOf(session.homeOption) + direction + homeOptions.length) % homeOptions.length];
      const mode = homeOption === 'hall-of-fame' ? session.mode : homeOption;
      return { ...session, heldCodes, mode, homeOption, hallOfFameOrigin: 'title',
        screen: event.code === 'Enter' ? homeOption === 'hall-of-fame' ? 'hall-of-fame' : mode === 'single' ? 'selection' : 'battle-options' : 'title' };
    }
    if (session.screen === 'selection') {
      if (event.code === 'Escape') return { ...session, heldCodes, screen: session.mode === 'single' ? 'title' : 'battle-format' };
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -characterColumns, ArrowDown: characterColumns }[event.code];
      if (direction !== undefined) {
        const index = characterIds.indexOf(session.characterId);
        const characterId = characterIds[(index + direction + characterIds.length) % characterIds.length];
        return { ...session, heldCodes, characterId };
      }
      if (event.code !== 'Enter') return { ...session, heldCodes };
      if (session.mode === 'multiplayer') return { ...session, heldCodes, screen: 'battle', visible: true };
      return { ...session, heldCodes, screen: 'entrance', entranceElapsedMs: 0 };
    }
    if (session.round.phase === 'results') {
      if (session.resultsElapsedMs < RESULTS_REVEAL_MS) return { ...session, heldCodes };
      if (event.code === 'Escape') return { ...session, heldCodes, screen: 'title', mode: 'single', homeOption: 'single' };
      if (event.code === 'KeyR') return { ...session, heldCodes, resultsHistoryExpanded: !session.resultsHistoryExpanded };
      return { ...session, heldCodes, screen: ['Enter', 'NumpadEnter'].includes(event.code) ? 'selection' : 'round' };
    }
    if (event.code === 'Escape') return { ...session, heldCodes };
    return { ...session, heldCodes, round: roundReducer(session.round, event) };
  }
  if (session.screen === 'entrance' && event.type === 'tick') {
    if (!session.visible || !Number.isFinite(event.elapsedMs) || event.elapsedMs <= 0) return session;
    const entranceElapsedMs = Math.min(CHARACTER_ENTRANCE_MS, session.entranceElapsedMs + event.elapsedMs);
    if (entranceElapsedMs < CHARACTER_ENTRANCE_MS) return { ...session, entranceElapsedMs };
    const round = roundReducer(session.round, { type: 'start', countdown: true });
    return { ...session, entranceElapsedMs, roundId: globalThis.crypto?.randomUUID?.() ?? `local-${Date.now()}-${++localRoundSequence}`,
      screen: 'round', resultsElapsedMs: 0, resultsHistoryExpanded: false, round: { ...round, heldCodes: session.heldCodes, blockedCodes: session.heldCodes } };
  }
  if (session.screen !== 'round') return session;
  if (event.type === 'tick') {
    const round = roundReducer(session.round, event);
    let resultsElapsedMs = session.resultsElapsedMs;
    if (session.visible && round.phase === 'results' && Number.isFinite(event.elapsedMs) && event.elapsedMs > 0) {
      const beforeResultsMs = session.round.phase === 'results' ? 0 : session.round.roundRemainingMs + (session.round.phase === 'countdown' ? session.round.countdownRemainingMs : 0);
      resultsElapsedMs = Math.min(RESULTS_REVEAL_MS, resultsElapsedMs + Math.max(0, event.elapsedMs - beforeResultsMs));
    }
    const history = session.round.phase !== 'results' && round.phase === 'results'
      ? recordSoloResult(session.history, round, session.roundId, Date.now()) : session.history;
    return round === session.round && resultsElapsedMs === session.resultsElapsedMs ? session : { ...session, round, resultsElapsedMs, history };
  }
  return { ...session,
    round: roundReducer(session.round, event) };
}

export function sessionPlayback(session: ArcadeSession) {
  const { phase } = session.round;
  return {
    running: session.visible && session.screen === 'round' && (phase === 'playing' || phase === 'success' || phase === 'countdown'),
    ending: session.screen === 'round' && phase === 'results',
  };
}
