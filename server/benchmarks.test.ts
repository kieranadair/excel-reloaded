import { expect, it, vi } from 'vitest';
import { sqliteTestBinding } from './sqlite-test-binding';
import { rebuildBenchmarks } from './benchmarks';
import { handleResultsRequest } from './results';
import { RESULTS_COHORT } from '../src/shared/results-contract';

it('builds current30day distributions, derives parent exposure and invalidates a moderated snapshot', async () => {
  const db = sqliteTestBinding();
  const now = 40 * 86400000;
  const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456', RESULTS_DB: db };
  try {
    const insert = db.sqlite.prepare('INSERT INTO round_summaries(id,cohort,accepted_at,score,completions,clean_completions,errors,timeouts,best_streak,categories) VALUES(?,?,?,?,0,0,0,0,0,?)');
    const categories = JSON.stringify({ 'formula:xlookup-rate': { clean: 2, workMs: 10000 }, 'formula:min-margin': { clean: 0, workMs: 20000 }, 'shortcut:jump-data-edge': { clean: 1, workMs: 10000 } });
    for (let i = 0; i < 100; i++) insert.run(`current-${i}`, RESULTS_COHORT, now - 1000, 200000 + i * 1000, categories);
    insert.run('expired', RESULTS_COHORT, now - 30 * 86400000 - 1, 9000000, categories);
    insert.run('other-cohort', 'old-cohort', now, 9000000, categories);
    expect((await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).status).toBe(503);
    await rebuildBenchmarks(env);
    const response = await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env);
    expect(response.status).toBe(200);
    const snapshot = await response.json();
    expect(snapshot.metrics.find((metric: { id: string }) => metric.id === 'score').count).toBe(100);
    const formulas = snapshot.metrics.find((metric: { id: string }) => metric.id === 'formula');
    expect(formulas.bins[4]).toBe(100);
    expect(formulas.count).toBe(100);
    expect(snapshot.metrics.find((metric: { id: string }) => metric.id === 'formula:xlookup-rate').bins[12]).toBe(100);
    expect(snapshot.metrics.find((metric: { id: string }) => metric.id === 'group:navigation').bins[6]).toBe(100);
    db.sqlite.prepare('INSERT INTO removed_results(id,removed_at) VALUES(?,?)').run('current-0', now);
    expect((await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).status).toBe(503);
    await rebuildBenchmarks(env);
    insert.run('not-in-snapshot-yet', RESULTS_COHORT, now, 200000, categories);
    expect((await (await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).json()).metrics.find((metric: { id: string }) => metric.id === 'score').count).toBe(99);
    clock.mockReturnValue(now + 25 * 3600000);
    expect((await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).status).toBe(503);
  } finally { clock.mockRestore(); db.sqlite.close(); }
});


it('does not turn zero exposure into a category sample and keeps assets available without the new migration', async () => {
  const db = sqliteTestBinding();
  const env = { ASSETS: { fetch: async () => new Response('game') }, RESULTS_ENABLED: 'true', RESULTS_SECRET: 'test-secret-not-used-outside-tests-123456', RESULTS_DB: db };
  try {
    db.sqlite.prepare('INSERT INTO round_summaries(id,cohort,accepted_at,score,completions,clean_completions,errors,timeouts,best_streak,categories) VALUES(?,?,?,?,0,0,0,0,0,?)').run('zero', RESULTS_COHORT, Date.now(), 0, JSON.stringify({ 'formula:xlookup-rate': { clean: 1, workMs: 0 } }));
    await rebuildBenchmarks(env);
    const snapshot = await (await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).json();
    expect(snapshot.metrics.find((metric: { id: string }) => metric.id === 'formula').count).toBe(0);
    expect(snapshot.metrics.find((metric: { id: string }) => metric.id === 'score').count).toBe(1);
    db.sqlite.exec('DROP TABLE benchmark_snapshots');
    expect((await handleResultsRequest(new Request('https://excel.test/api/benchmarks'), env)).status).toBe(503);
    expect(await (await handleResultsRequest(new Request('https://excel.test/'), env)).text()).toBe('game');
  } finally { db.sqlite.close(); }
});
