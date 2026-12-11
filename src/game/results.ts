export const RESULTS_EXPLOSION_MS = 1000;
export const RESULTS_COUNT_UP_MS = 2000;
export const RESULTS_REVEAL_MS = RESULTS_EXPLOSION_MS + RESULTS_COUNT_UP_MS;

export function resultsPresentation(finalScore: number, elapsedMs: number) {
  const fraction = Math.max(0, Math.min(1, (elapsedMs - RESULTS_EXPLOSION_MS) / RESULTS_COUNT_UP_MS));
  return {
    phase: elapsedMs < RESULTS_EXPLOSION_MS ? 'explosion' : elapsedMs < RESULTS_REVEAL_MS ? 'count-up' : 'ready',
    displayedScore: Math.round(finalScore * fraction),
  } as const;
}
