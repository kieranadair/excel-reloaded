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
