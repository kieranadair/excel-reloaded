export const TOP100_CELEBRATION_MS = 2200;
export interface Top100Flow {
  phase: 'celebration' | 'naming' | 'complete';
  elapsedMs: number;
}
export type Top100Event = { type: 'tick'; elapsedMs: number } | { type: 'named' };
export const createTop100Flow = (): Top100Flow => ({ phase: 'celebration', elapsedMs: 0 });
export function top100FlowReducer(state: Top100Flow, event: Top100Event): Top100Flow {
  if (event.type === 'tick' && state.phase === 'celebration') {
    const elapsedMs = state.elapsedMs + Math.max(0, event.elapsedMs);
    return { phase: elapsedMs >= TOP100_CELEBRATION_MS ? 'naming' : 'celebration', elapsedMs };
  }
  if (event.type === 'named' && state.phase === 'naming') return { ...state, phase: 'complete' };
  return state;
}
