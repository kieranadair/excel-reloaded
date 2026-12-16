import { expect, it, vi } from 'vitest';
import { createResultsClient } from './shared-results';
import { createRound, roundReducer } from '../game/round';
import { roundSubmission } from '../shared/results-contract';

it('uses the same-origin bounded JSON contract without a retry queue', async () => {
  const transport = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ token: 'a'.repeat(64) }))
    .mockResolvedValueOnce(Response.json({ error: 'Shared capacity reached' }, { status: 503 }));
  const client = createResultsClient(transport);
  const token = await client.start();
  expect(token).toBe('a'.repeat(64));
  expect(transport.mock.calls[0][0]).toBe('/api/rounds');
  expect(JSON.parse(transport.mock.calls[0][1]!.body as string)).toMatchObject({ mode: 'solo', durationMs: 90000 });
  const round = roundSubmission(roundReducer(roundReducer(createRound(), { type: 'start' }), { type: 'tick', elapsedMs: 90000 }));
  await expect(client.submit(token, round)).rejects.toThrow('Shared capacity reached');
  expect(transport).toHaveBeenCalledTimes(2);
  expect(transport.mock.calls[1][1]!.signal).toBeInstanceOf(AbortSignal);
});

it('rejects malformed or inconsistent server receipts and oversized boards', async () => {
  const round = roundSubmission(roundReducer(roundReducer(createRound(), { type: 'start' }), { type: 'tick', elapsedMs: 90000 }));
  const transport = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ token: 'public-id' }))
    .mockResolvedValueOnce(Response.json({ id: 'a'.repeat(36), score: round.score + 1, qualified: false }))
    .mockResolvedValueOnce(Response.json({ entries: Array.from({ length: 101 }, () => ({})) }));
  const client = createResultsClient(transport);
  await expect(client.start()).rejects.toThrow();
  await expect(client.submit('a'.repeat(64), round)).rejects.toThrow();
  await expect(client.board()).rejects.toThrow('Leaderboard unavailable');
});

it('returns the just-named board snapshot and rejects a stale anonymous acknowledgement', async () => {
  const id = '00000000-0000-0000-0000-000000000001';
  const entry = { id, score: 3254300, acceptedAt: 1_000_000, initials: 'KAD', country: 'AU' };
  const transport = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json({ entries: [entry], updatedAt: 1_000_100 }))
    .mockResolvedValueOnce(Response.json({ entries: [{ ...entry, initials: null, country: null }], updatedAt: 1_000_100 }));
  const client = createResultsClient(transport);
  expect((await client.name(id, 'a'.repeat(64), 'kad', 'AU')).entries).toEqual([entry]);
  expect(transport.mock.calls[0][0]).toBe(`/api/results/${id}/name`);
  await expect(client.name(id, 'a'.repeat(64), 'KAD', 'AU')).rejects.toThrow('Could not confirm your leaderboard entry');
});


it('rejects a legacy cached board containing unnamed rows', async () => {
  const transport = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ entries: [{ id: 'legacy', score: 9999, acceptedAt: 1, initials: null, country: null }], updatedAt: 2 }));
  await expect(createResultsClient(transport).board()).rejects.toThrow('Leaderboard unavailable');
});

it('loads benchmarks once per results round, shares in-flight work and retries only explicitly', async () => {
  const transport = vi.fn<typeof fetch>().mockImplementation(async () => Response.json({ error: 'Updating' }, { status: 503 }));
  const client = createResultsClient(transport);
  await Promise.all([client.benchmarks('round-one').catch(() => {}), client.benchmarks('round-one').catch(() => {})]);
  expect(transport).toHaveBeenCalledTimes(1);
  await client.benchmarks('round-one').catch(() => {});
  expect(transport).toHaveBeenCalledTimes(1);
  await client.benchmarks('round-one', true).catch(() => {});
  expect(transport).toHaveBeenCalledTimes(2);
  await client.benchmarks('round-one').catch(() => {});
  expect(transport).toHaveBeenCalledTimes(2);
  await client.benchmarks('round-two').catch(() => {});
  expect(transport).toHaveBeenCalledTimes(3);
});
