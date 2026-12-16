import { validBenchmarkSnapshot, type BenchmarkSnapshot } from '../shared/benchmarks';
import { isCountryCode } from '../shared/countries';
import { CONTENT_VERSION, SCORING_VERSION } from '../game/round-config';
import { RESULTS_DURATION_MS, type AcceptedResult, type LeaderboardSnapshot, type RoundSubmission } from '../shared/results-contract';

type Transport = typeof fetch;

export class ResultsServiceError extends Error {
  constructor(message: string, readonly status: number) { super(message); }
}

function validBoard(result: LeaderboardSnapshot): result is LeaderboardSnapshot {
  return result && Number.isFinite(result.updatedAt) && Array.isArray(result.entries) && result.entries.length <= 100 && result.entries.every(entry =>
    entry && typeof entry.id === 'string' && Number.isSafeInteger(entry.score) && entry.score >= 0 && Number.isFinite(entry.acceptedAt) &&
    typeof entry.initials === 'string' && /^[A-Z]{3}$/.test(entry.initials) && isCountryCode(entry.country));
}

export function createResultsClient(transport: Transport = fetch) {
  let roundBenchmarks: { roundId: string; promise: Promise<BenchmarkSnapshot> } | null = null;
  async function call(path: string, body?: unknown) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await transport(`/api/${path}`, { method: body === undefined ? 'GET' : 'POST',
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal,
        cache: body === undefined ? 'default' : 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new ResultsServiceError(typeof result.error === 'string' ? result.error : 'Shared results unavailable', response.status);
      return result;
    } finally { clearTimeout(timeout); }
  }
  return {
    async start(): Promise<string> {
      const result = await call('rounds', { mode: 'solo', durationMs: RESULTS_DURATION_MS, scoringVersion: SCORING_VERSION, contentVersion: CONTENT_VERSION });
      if (typeof result.token !== 'string' || !/^[a-f0-9]{64}$/.test(result.token)) throw new Error('Shared results unavailable');
      return result.token;
    },
    async submit(token: string, round: RoundSubmission): Promise<AcceptedResult> {
      const result = await call('results', { token, round });
      if (typeof result.id !== 'string' || !/^[a-f0-9-]{36}$/.test(result.id) || result.score !== round.score || typeof result.qualified !== 'boolean'
        || (result.qualified && (typeof result.editCapability !== 'string' || !/^[a-f0-9]{64}$/.test(result.editCapability)))) throw new Error('Shared results unavailable');
      return result;
    },
    async name(id: string, capability: string, initials: string, country: string): Promise<LeaderboardSnapshot> {
      const result = await call(`results/${id}/name`, { capability, initials, country });
      if (!validBoard(result) || !result.entries.some(entry => entry.id === id && entry.initials === initials.toUpperCase() && entry.country === country)) throw new Error('Could not confirm your leaderboard entry. Try again.');
      return result;
    },
    benchmarks(roundId: string, refresh = false): Promise<BenchmarkSnapshot> {
      if (roundBenchmarks?.roundId === roundId && !refresh) return roundBenchmarks.promise;
      const promise = call('benchmarks').then(result => {
        if (!validBenchmarkSnapshot(result)) throw new Error('Benchmarks unavailable');
        return result;
      });
      roundBenchmarks = { roundId, promise };
      return promise;
    },
    async board(): Promise<LeaderboardSnapshot> {
      const result = await call('leaderboard');
      if (!validBoard(result)) throw new Error('Leaderboard unavailable');
      return result;
    },
  };
}
