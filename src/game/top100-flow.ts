import { countryCodes } from '../shared/countries';
import { normalizeInitials } from '../shared/initials';
import type { LeaderboardSnapshot } from '../shared/results-contract';

export const TOP100_CELEBRATION_MS = 2200;
const names = new Intl.DisplayNames(['en'], { type: 'region' });
const countryChoices = countryCodes.map(code => ({ code, name: names.of(code)! })).sort((a, b) => a.name.localeCompare(b.name, 'en'));
export function matchingCountries(query: string) {
  const prefix = query.trim().toLocaleLowerCase('en');
  return prefix ? countryChoices.filter(choice => choice.name.toLocaleLowerCase('en').startsWith(prefix)) : [];
}

export interface Top100Flow {
  phase: 'celebration' | 'naming' | 'saving' | 'complete';
  stage: 'initials' | 'country' | 'continue';
  elapsedMs: number;
  initials: string;
  countryQuery: string;
  country: string | null;
  suggestionIndex: number;
  suppressedQuery: string | null;
  heldCodes: string[];
  requestId: number;
  message: string;
  terminal: boolean;
  board: LeaderboardSnapshot | null;
}
export type Top100Event = { type: 'tick'; elapsedMs: number } | { type: 'blur' }
  | { type: 'initials' | 'country'; value: string; composing?: boolean }
  | { type: 'keyDown'; code: string; repeat?: boolean; isComposing?: boolean; shiftKey?: boolean }
  | { type: 'keyUp'; code: string }
  | { type: 'saved'; requestId: number; board: LeaderboardSnapshot }
  | { type: 'failed'; requestId: number; message: string; terminal: boolean };
export const createTop100Flow = (): Top100Flow => ({ phase: 'celebration', stage: 'initials', elapsedMs: 0, initials: '', countryQuery: '', country: null,
  suggestionIndex: 0, suppressedQuery: null, heldCodes: [], requestId: 0, message: '', terminal: false, board: null });

export function top100FlowReducer(state: Top100Flow, event: Top100Event): Top100Flow {
  if (event.type === 'blur') return { ...state, heldCodes: [] };
  if (event.type === 'keyUp') return { ...state, heldCodes: state.heldCodes.filter(code => code !== event.code) };
  if (event.type === 'tick' && state.phase === 'celebration') {
    if (!Number.isFinite(event.elapsedMs) || event.elapsedMs <= 0) return state;
    const elapsedMs = Math.min(TOP100_CELEBRATION_MS, state.elapsedMs + event.elapsedMs);
    return { ...state, phase: elapsedMs === TOP100_CELEBRATION_MS ? 'naming' : 'celebration', elapsedMs };
  }
  if (event.type === 'saved') return state.phase === 'saving' && state.requestId === event.requestId ? { ...state, phase: 'complete', board: event.board } : state;
  if (event.type === 'failed') return state.phase === 'saving' && state.requestId === event.requestId
    ? { ...state, phase: 'naming', message: event.message, terminal: event.terminal } : state;
  if (event.type === 'keyDown') {
    const heldCodes = [...new Set([...state.heldCodes, event.code])];
    if (event.repeat || event.isComposing || state.heldCodes.includes(event.code) || state.phase !== 'naming') return { ...state, heldCodes };
    const next = { ...state, heldCodes };
    const code = event.code === 'Tab' ? event.shiftKey ? 'ArrowLeft' : 'ArrowRight' : event.code;
    if (code === 'Escape' || (state.terminal && ['Enter', 'NumpadEnter'].includes(code))) return { ...next, phase: 'complete', requestId: state.requestId + 1 };
    if (state.terminal) return next;
    if (code === 'ArrowLeft') return { ...next, stage: state.stage === 'continue' ? 'country' : 'initials' };
    if (code === 'ArrowRight') {
      if (state.stage === 'initials' && normalizeInitials(state.initials)) return { ...next, stage: 'country' };
      if (state.stage === 'country' && state.country) return { ...next, stage: 'continue' };
    }
    if (state.stage === 'continue' && code === 'Backspace') return { ...next, stage: 'country', country: null, suppressedQuery: state.countryQuery, message: '' };
    if (state.stage === 'country' && ['ArrowUp', 'ArrowDown'].includes(code)) {
      const matches = matchingCountries(state.countryQuery);
      if (matches.length && matches.length <= 5) return { ...next, suggestionIndex: (state.suggestionIndex + (code === 'ArrowUp' ? -1 : 1) + matches.length) % matches.length };
    }
    if (['Enter', 'NumpadEnter'].includes(code)) {
      if (state.stage === 'initials' && normalizeInitials(state.initials)) return { ...next, stage: 'country' };
      if (state.stage === 'country') {
        const matches = matchingCountries(state.countryQuery);
        if (matches.length && matches.length <= 5) return { ...next, country: matches[state.suggestionIndex]?.code ?? matches[0].code, stage: 'continue', message: '' };
      }
      if (state.stage === 'continue' && normalizeInitials(state.initials) && state.country) return { ...next, phase: 'saving', message: '', requestId: state.requestId + 1 };
    }
    return next;
  }
  if (state.phase !== 'naming' || state.terminal) return state;
  if (event.type === 'initials' && state.stage === 'initials') {
    const initials = event.value.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase();
    const permitted = normalizeInitials(initials);
    return { ...state, initials, stage: permitted && !event.composing ? 'country' : 'initials', message: initials.length === 3 && !permitted ? 'Choose three permitted letters.' : '' };
  }
  if (event.type === 'country' && state.stage === 'country') {
    const countryQuery = event.value.slice(0, 80);
    const matches = matchingCountries(countryQuery);
    const automatic = matches.length === 1 && countryQuery !== state.suppressedQuery && !event.composing;
    return { ...state, countryQuery, country: automatic ? matches[0].code : null, stage: automatic ? 'continue' : 'country', suggestionIndex: 0,
      suppressedQuery: countryQuery === state.suppressedQuery ? state.suppressedQuery : null, message: '' };
  }
  return state;
}
