import type { FriendEnv } from './friend-battle';
import type { D1Database as WorkerD1Database, Fetcher as WorkerFetcher } from '@cloudflare/workers-types';

declare global { type Fetcher = WorkerFetcher; type D1Database = WorkerD1Database }

export interface ResultsEnv extends Omit<CloudflareEnv, 'ASSETS' | 'RESULTS_DB' | keyof FriendEnv>, FriendEnv {
  ASSETS: { fetch(request: Request): Promise<Response> };
  RESULTS_DB?: Pick<WorkerD1Database, 'prepare' | 'batch'>;
  RESULTS_ENABLED: string;
  RESULTS_SECRET?: string;
}

export const resultsLimits = {
  startsPerDay: 2048,
  startsPerMinute: 8,
  startsPerHour: 120,
  acceptedPerDay: 1024,
  tokenLifetimeMs: 15 * 60_000,
  replayLifetimeMs: 24 * 60 * 60_000,
  nameLifetimeMs: 15 * 60_000,
  summaryLifetimeMs: 30 * 24 * 60 * 60_000,
  cleanupBatch: 256,
};
