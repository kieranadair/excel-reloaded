import { characterIds, characterColumns, type CharacterId } from './character-selection';
import { RESULTS_REVEAL_MS } from './results';
import { createRound, roundReducer } from './round';
import type { RoundEvent, RoundOptions, RoundState } from './types';

export type SessionEvent = RoundEvent | { type: 'focus' };

export interface ArcadeSession {
  screen: 'title' | 'selection' | 'round';
  mode: 'single' | 'multiplayer';
  characterId: CharacterId;
  heldCodes: string[];
  resultsElapsedMs: number;
  resultsSuspended: boolean;
  round: RoundState;
}

export function createSession(options: RoundOptions = {}): ArcadeSession {
  return { screen: 'title', mode: 'single', characterId: 'max-cells', resultsElapsedMs: 0, resultsSuspended: false, heldCodes: [], round: createRound(options) };
}

export function sessionReducer(session: ArcadeSession, event: SessionEvent): ArcadeSession {
  if (event.type === 'focus') return session.resultsSuspended ? { ...session, resultsSuspended: false } : session;
  if (event.type === 'pause' && session.screen === 'round' && session.round.phase === 'results') return { ...session, heldCodes: [], resultsSuspended: true };
  if (event.type === 'keyUp') {
    return { ...session, heldCodes: session.heldCodes.filter(code => code !== event.code),
      round: roundReducer(session.round, event) };
  }
  if (event.type === 'keyDown') {
    const heldCodes = [...new Set([...session.heldCodes, event.code])];
    if (event.repeat || event.isComposing || session.heldCodes.includes(event.code)) return { ...session, heldCodes };
    if (session.screen === 'title') {
      const mode = ['ArrowRight', 'ArrowDown'].includes(event.code) ? 'multiplayer'
        : ['ArrowLeft', 'ArrowUp'].includes(event.code) ? 'single' : session.mode;
      return { ...session, heldCodes, mode,
        screen: event.code === 'Enter' && mode === 'single' ? 'selection' : 'title' };
    }
    if (session.screen === 'selection') {
      if (event.code === 'Escape') return { ...session, heldCodes, screen: 'title' };
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -characterColumns, ArrowDown: characterColumns }[event.code];
      if (direction !== undefined) {
        const index = characterIds.indexOf(session.characterId);
        const characterId = characterIds[(index + direction + characterIds.length) % characterIds.length];
        return { ...session, heldCodes, characterId };
      }
      if (event.code !== 'Enter') return { ...session, heldCodes };
      const round = roundReducer(session.round, { type: 'start', countdown: true });
      return { ...session, heldCodes, resultsElapsedMs: 0, resultsSuspended: false, screen: 'round', round: { ...round, heldCodes, blockedCodes: heldCodes } };
    }
    if (session.round.phase === 'results') {
      return { ...session, heldCodes, screen: event.code === 'Enter' && !session.resultsSuspended && session.resultsElapsedMs >= RESULTS_REVEAL_MS ? 'selection' : 'round' };
    }
    if (event.code === 'Escape') return sessionReducer({ ...session, heldCodes }, { type: 'pause' });
    if (session.round.phase === 'paused' && event.code === 'Enter') {
      return { ...session, heldCodes, round: { ...roundReducer(session.round, { type: 'resume' }), heldCodes } };
    }
    return { ...session, heldCodes, round: roundReducer(session.round, event) };
  }
  if (session.screen !== 'round') return event.type === 'pause' ? { ...session, heldCodes: [] } : session;
  if (event.type === 'tick') {
    if (session.resultsSuspended && session.round.phase === 'results') return session;
    const round = roundReducer(session.round, event);
    let resultsElapsedMs = session.resultsElapsedMs;
    if (round.phase === 'results' && Number.isFinite(event.elapsedMs) && event.elapsedMs > 0) {
      const beforeResultsMs = session.round.phase === 'results' ? 0 : session.round.roundRemainingMs + (session.round.phase === 'countdown' ? session.round.countdownRemainingMs : 0);
      resultsElapsedMs = Math.min(RESULTS_REVEAL_MS, resultsElapsedMs + Math.max(0, event.elapsedMs - beforeResultsMs));
    }
    return round === session.round && resultsElapsedMs === session.resultsElapsedMs ? session : { ...session, round, resultsElapsedMs };
  }
  return { ...session, heldCodes: event.type === 'pause' ? [] : session.heldCodes,
    round: roundReducer(session.round, event) };
}

export function sessionPlayback(session: ArcadeSession) {
  const { phase, countdownKind } = session.round;
  return {
    running: session.screen === 'round' && (phase === 'playing' || phase === 'success' || (phase === 'countdown' && countdownKind === 'start')),
    ending: session.screen === 'round' && phase === 'results',
  };
}
