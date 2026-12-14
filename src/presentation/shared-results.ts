import { CONTENT_VERSION, SCORING_VERSION } from '../game/round-config';
import { RESULTS_DURATION_MS, type AcceptedResult, type BoardEntry, type RoundSubmission } from '../shared/results-contract';

type Transport = typeof fetch;

export function createResultsClient(transport: Transport = fetch) {
  async function call(path: string, body?: unknown) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 2500);
    try {
      const response = await transport(`/api/${path}`, { method: body === undefined ? 'GET' : 'POST',
        headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
        body: body === undefined ? undefined : JSON.stringify(body), signal: controller.signal,
        cache: body === undefined ? 'default' : 'no-store' });
      const result = await response.json();
      if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Shared results unavailable');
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
    async name(id: string, capability: string, initials: string, country: string): Promise<{ id: string; initials: string; country: string }> {
      return call(`results/${id}/name`, { capability, initials, country });
    },
    async board(): Promise<{ entries: BoardEntry[]; updatedAt: number }> {
      const result = await call('leaderboard');
      if (!Array.isArray(result.entries) || result.entries.length > 100 || result.entries.some((entry: BoardEntry) =>
        typeof entry.id !== 'string' || !Number.isSafeInteger(entry.score) || entry.score < 0 ||
        !(entry.initials === null || typeof entry.initials === 'string') || !(entry.country === null || typeof entry.country === 'string'))) throw new Error('Leaderboard unavailable');
      return result;
    },
  };
}
