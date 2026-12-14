import { cleanupResults, handleResultsRequest } from './results';
import type { ResultsEnv } from './env';

type Lifetime = { waitUntil(promise: Promise<unknown>): void };

export default {
  async fetch(request: Request, env: ResultsEnv, context: Lifetime) {
    const url = new URL(request.url);
    const boardKey = new Request(`${url.origin}/api/leaderboard`);
    const cache = (globalThis.caches as CacheStorage & { default?: Cache } | undefined)?.default;
    if (cache && request.method === 'GET' && url.pathname === '/api/leaderboard' && env.RESULTS_ENABLED === 'true') {
      const cached = await cache.match(boardKey).catch(() => undefined);
      if (cached) return cached;
    }
    const response = await handleResultsRequest(request, env);
    if (cache && response.ok && url.pathname.startsWith('/api/')) {
      context.waitUntil((request.method === 'GET' && url.pathname === '/api/leaderboard'
        ? cache.put(boardKey, response.clone()) : cache.delete(boardKey)).catch(() => {}));
    }
    return response;
  },
  scheduled(_event: unknown, env: ResultsEnv, context: Lifetime) {
    context.waitUntil(cleanupResults(env));
  },
};
