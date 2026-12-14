export { BattleRoom } from './battle-object';
import { handleFriendRequest } from './friend-battle';
import { rebuildBenchmarks } from './benchmarks';
import { cleanupResults, handleResultsRequest } from './results';
import type { ResultsEnv } from './env';

type Lifetime = { waitUntil(promise: Promise<unknown>): void };

export default {
  async fetch(request: Request, env: ResultsEnv, context: Lifetime) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/battle/')) return handleFriendRequest(request, env);
    const cacheable = ['/api/leaderboard', '/api/benchmarks'].includes(url.pathname);
    const readKey = new Request(`${url.origin}${url.pathname}`);
    const boardKey = new Request(`${url.origin}/api/leaderboard`);
    const cache = (globalThis.caches as CacheStorage & { default?: Cache } | undefined)?.default;
    if (cache && request.method === 'GET' && cacheable && env.RESULTS_ENABLED === 'true') {
      const cached = await cache.match(readKey).catch(() => undefined);
      if (cached) return cached;
    }
    const response = await handleResultsRequest(request, env);
    if (cache && response.ok && url.pathname.startsWith('/api/')) {
      context.waitUntil((request.method === 'GET' && cacheable
        ? cache.put(readKey, response.clone()) : cache.delete(boardKey)).catch(() => {}));
    }
    return response;
  },
  scheduled(_event: unknown, env: ResultsEnv, context: Lifetime) {
    context.waitUntil((async () => {
      await cleanupResults(env);
      await rebuildBenchmarks(env);
    })().catch(() => {}));
  },
};
