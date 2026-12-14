import { useEffect, useId, useMemo, useState } from 'react';
import type { RoundState } from '../game/types';
import { BENCHMARK_BINS, BENCHMARK_MIN_SAMPLES, benchmarkDefinitions, benchmarkExposures, benchmarkPlacement, benchmarkQuantile, type BenchmarkMetric, type BenchmarkSnapshot } from '../shared/benchmarks';
import type { createResultsClient } from '../presentation/shared-results';
import './benchmarks.css';

type Client = ReturnType<typeof createResultsClient>;
const quintileColors = ['#235075', '#26738a', '#369b91', '#8cc968', '#dfff48'];
const formatValue = (value: number, unit: BenchmarkMetric['unit']) => unit === 'points' ? Math.round(value).toLocaleString('en-US') : value.toFixed(1);

export function PerformanceBenchmarks({ client, round, accepted }: { client: Client; round: RoundState; accepted: boolean }) {
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<BenchmarkSnapshot | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const exposures = useMemo(() => benchmarkExposures(round.promptSummaries), [round.promptSummaries]);
  const choices = benchmarkDefinitions.filter(definition => !['score', 'formula', 'shortcut'].includes(definition.id) && exposures[definition.id]?.workMs > 0);
  const [selected, setSelected] = useState('');
  const detailId = choices.some(choice => choice.id === selected) ? selected : choices[0]?.id;
  useEffect(() => {
    if (!open || snapshot) return;
    let current = true;
    setError(false);
    void client.benchmarks().then(value => { if (current) setSnapshot(value); }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [client, open, attempt, snapshot]);
  const playerValue = (id: string) => id === 'score' ? round.score : exposures[id]?.workMs > 0 ? exposures[id].clean * 60000 / exposures[id].workMs : undefined;
  return <details className="performance-benchmarks shared-results" onToggle={event => setOpen(event.currentTarget.open)}>
    <summary>PERFORMANCE BENCHMARKS <span>OVERALL · FORMULAS · SHORTCUTS</span></summary>
    {open && <div className="benchmark-panel">
      <p>{accepted ? 'Your submitted round' : 'Your local round'} compared with submitted 90-second solo rounds. Repeat players may appear more than once.</p>
      {error ? <p role="status">Benchmarks unavailable or updating. Your score and replay are ready. <button onClick={() => setAttempt(value => value + 1)}>Try again</button></p>
        : !snapshot ? <p role="status">Loading benchmarks…</p> : <>
          <p className="benchmark-window">{new Date(snapshot.windowStart).toLocaleDateString()} – {new Date(snapshot.updatedAt).toLocaleDateString()} · Updated {new Date(snapshot.updatedAt).toLocaleString()} · {snapshot.cohort}</p>
          <div className="benchmark-grid">{['score', 'formula', 'shortcut'].filter(id => id === 'score' || exposures[id]?.workMs > 0).map(id => <Distribution key={id} metric={snapshot.metrics.find(metric => metric.id === id)!} value={playerValue(id)} />)}
            <section className="benchmark-detail"><label>EXPLORE YOUR CATEGORIES<select value={detailId ?? ''} onChange={event => setSelected(event.target.value)}>{choices.map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}</select></label>
              {detailId ? <Distribution metric={snapshot.metrics.find(metric => metric.id === detailId)!} value={playerValue(detailId)} /> : <p>No category exposure this round.</p>}
            </section>
          </div>
          <p className="benchmark-method">Observed distributions, shaded into five quintiles. Binned percentile estimates; equal values share placement. Final bin includes higher values. Category rates count clean completions per active minute, including recovery and timeout work; display holds are excluded.</p>
        </>}
    </div>}
  </details>;
}

function Distribution({ metric, value }: { metric: BenchmarkMetric; value: number | undefined }) {
  const clipId = useId().replaceAll(':', '');
  if (metric.count < BENCHMARK_MIN_SAMPLES) return <section className="benchmark-card"><h3>{metric.label}</h3><strong className="benchmark-building">BENCHMARK BUILDING</strong><p>{metric.count} / {BENCHMARK_MIN_SAMPLES} submitted rounds</p>{value !== undefined && <small>Your result: {formatValue(value, metric.unit)} {metric.unit}</small>}</section>;
  if (value === undefined) return <section className="benchmark-card"><h3>{metric.label}</h3><p>Not played this round.</p><small>{metric.count} submitted rounds</small></section>;
  const bucket = Math.min(BENCHMARK_BINS - 1, Math.max(0, Math.floor(value / metric.step)));
  const populated = metric.bins.flatMap((count, index) => count ? [index] : []);
  const first = Math.max(0, Math.min(bucket, populated[0]) - 1);
  const end = Math.min(BENCHMARK_BINS, Math.max(bucket, populated.at(-1)!) + 2);
  const width = 400;
  const x = (value: number) => Math.max(0, Math.min(width, (value / metric.step - first) * width / (end - first)));
  const max = Math.max(...metric.bins);
  const points = metric.bins.slice(first, end).map((count, index) => `${x((first + index + .5) * metric.step)},${90 - 75 * count / max}`).join(' L');
  const path = `M0,90 L${points} L400,90 Z`;
  const boundaries = [first * metric.step, ...[.2, .4, .6, .8].map(fraction => benchmarkQuantile(metric, fraction)), end * metric.step];
  const marker = x(Math.min(value, (BENCHMARK_BINS - .5) * metric.step));
  return <section className="benchmark-card">
    <h3>{metric.label}</h3><strong>{formatValue(value, metric.unit)} <small>{metric.unit}</small></strong><p>Estimated percentile: {benchmarkPlacement(metric, value)}</p>
    <svg viewBox="0 0 400 110" role="img" aria-label={`${metric.label}: observed distribution, your result ${formatValue(value, metric.unit)}, estimated percentile ${benchmarkPlacement(metric, value)}`}>
      <defs><clipPath id={clipId}><path d={path} /></clipPath></defs>
      {quintileColors.map((color, index) => <rect key={color} x={x(boundaries[index])} y={0} width={Math.max(0, x(boundaries[index + 1]) - x(boundaries[index]))} height={90} fill={color} clipPath={`url(#${clipId})`} />)}
      <path d={path} fill="none" stroke="#7fe9dc" strokeWidth={1.5} />
      <line x1={marker} x2={marker} y1={3} y2={96} stroke="#ef45ae" strokeWidth={3} /><circle cx={marker} cy={6} r={5} fill="#fff" />
      <text x={1} y={108}>{formatValue(first * metric.step, metric.unit)}</text><text x={399} y={108} textAnchor="end">{formatValue(end * metric.step, metric.unit)}{end === BENCHMARK_BINS ? '+' : ''}</text>
    </svg>
    <small>{metric.count.toLocaleString()} submitted rounds · <span className="benchmark-marker-key">● YOUR ROUND</span></small>
  </section>;
}
