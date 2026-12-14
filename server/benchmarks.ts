import type { ResultsEnv } from './env';
import { RESULTS_COHORT } from '../src/shared/results-contract';
import { BENCHMARK_BINS, BENCHMARK_MAX_AGE_MS, BENCHMARK_MAX_ROUNDS, BENCHMARK_WINDOW_MS, benchmarkDefinitions, benchmarkTaxonomy, type BenchmarkSnapshot } from '../src/shared/benchmarks';

type Database = NonNullable<ResultsEnv['RESULTS_DB']>;
export async function rebuildBenchmarks(env: ResultsEnv) {
  if (env.RESULTS_ENABLED !== 'true' || !env.RESULTS_DB) return false;
  const db = env.RESULTS_DB;
  const now = Date.now();
  const revision = await db.prepare('SELECT revision FROM benchmark_state WHERE id=1').first<number>('revision');
  if (revision === null) return false;
  const rows = await db.prepare(`WITH bounded AS MATERIALIZED (
    SELECT id,score,categories FROM round_summaries WHERE cohort=? AND accepted_at>=? AND accepted_at<=? ORDER BY accepted_at LIMIT ?
  ), taxonomy AS MATERIALIZED (SELECT json_extract(value,'$.leaf') AS leaf,json_extract(value,'$.parent') AS parent,json_extract(value,'$.group') AS parent_group FROM json_each(?)),
  exposure AS MATERIALIZED (
    SELECT b.id,j.key AS leaf,json_extract(j.value,'$.clean') AS clean,json_extract(j.value,'$.workMs') AS work_ms,t.parent,t.parent_group
    FROM bounded b,json_each(b.categories) j JOIN taxonomy t ON t.leaf=j.key
  ), expanded AS (
    SELECT id,leaf AS category,clean,work_ms FROM exposure
    UNION ALL SELECT id,parent,clean,work_ms FROM exposure
    UNION ALL SELECT id,parent_group,clean,work_ms FROM exposure WHERE parent_group IS NOT NULL
  ), per_round AS (
    SELECT id,category,SUM(clean) AS clean,SUM(work_ms) AS work_ms FROM expanded GROUP BY id,category
  ), values_by_metric AS (
    SELECT 'score' AS category,MIN(?,CAST(score/? AS INTEGER)) AS bucket FROM bounded
    UNION ALL SELECT category,MIN(?,CAST(clean*60000.0/work_ms AS INTEGER)) FROM per_round WHERE work_ms>0
  ) SELECT category,bucket,COUNT(*) AS n,(SELECT COUNT(*) FROM bounded) AS population FROM values_by_metric GROUP BY category,bucket`)
    .bind(RESULTS_COHORT, now - BENCHMARK_WINDOW_MS, now, BENCHMARK_MAX_ROUNDS + 1, JSON.stringify(benchmarkTaxonomy), BENCHMARK_BINS - 1, benchmarkDefinitions.find(metric => metric.id === 'score')!.step, BENCHMARK_BINS - 1)
    .all<{ category: string; bucket: number; n: number; population: number }>();
  if (rows.results.some(row => row.population > BENCHMARK_MAX_ROUNDS)) return false;
  const snapshot: BenchmarkSnapshot = { cohort: RESULTS_COHORT, updatedAt: now, windowStart: now - BENCHMARK_WINDOW_MS,
    metrics: benchmarkDefinitions.map(definition => ({ ...definition, bins: Array<number>(BENCHMARK_BINS).fill(0), count: 0 })) };
  const metrics = new Map(snapshot.metrics.map(metric => [metric.id, metric]));
  for (const row of rows.results) {
    const metric = metrics.get(row.category);
    if (!metric) continue;
    metric.bins[row.bucket] = row.n;
    metric.count += row.n;
  }
  const saved = await db.batch([
    db.prepare('DELETE FROM benchmark_snapshots WHERE cohort<>?').bind(RESULTS_COHORT),
    db.prepare(`INSERT INTO benchmark_snapshots(cohort,updated_at,revision,payload)
    SELECT ?,?,?,? WHERE EXISTS(SELECT 1 FROM benchmark_state WHERE id=1 AND revision=?)
    ON CONFLICT(cohort) DO UPDATE SET updated_at=excluded.updated_at,revision=excluded.revision,payload=excluded.payload`)
    .bind(RESULTS_COHORT, now, revision, JSON.stringify(snapshot), revision),
  ]);
  return Boolean(saved[1].meta.changes);
}
export async function readBenchmarks(db: Database) {
  const payload = await db.prepare(`SELECT payload FROM benchmark_snapshots WHERE cohort=? AND updated_at>=?
    AND revision=(SELECT revision FROM benchmark_state WHERE id=1)`)
    .bind(RESULTS_COHORT, Date.now() - BENCHMARK_MAX_AGE_MS).first<string>('payload');
  return payload ? JSON.parse(payload) as BenchmarkSnapshot : null;
}
