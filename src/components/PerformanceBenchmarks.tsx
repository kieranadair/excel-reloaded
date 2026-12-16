import { useEffect, useId, useMemo, useState, useRef, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import type { RoundState } from '../game/types';
import { BENCHMARK_BINS, BENCHMARK_MIN_SAMPLES, benchmarkDefinitions, benchmarkExposures, benchmarkPlacement, benchmarkQuantile, type BenchmarkMetric, type BenchmarkSnapshot } from '../shared/benchmarks';
import type { createResultsClient } from '../presentation/shared-results';
import './benchmarks.css';

type Client = ReturnType<typeof createResultsClient>;
const quintileColors = ['#235075', '#26738a', '#369b91', '#8cc968', '#dfff48'];
const formatValue = (value: number, unit: BenchmarkMetric['unit']) => unit === 'points' ? Math.round(value).toLocaleString('en-US') : value.toFixed(1);

export function PerformanceBenchmarks({ client, round, roundId, blocked }: { client: Client; round: RoundState; roundId: string; blocked: boolean }) {
  const panel = useRef<HTMLElement>(null);
  const category = useRef<HTMLSelectElement>(null);
  const retry = useRef<HTMLButtonElement>(null);
  const loadedAttempt = useRef(-1);
  const [snapshot, setSnapshot] = useState<BenchmarkSnapshot | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const exposures = useMemo(() => benchmarkExposures(round.promptSummaries), [round.promptSummaries]);
  const choices = benchmarkDefinitions.filter(definition => !['score', 'formula', 'shortcut'].includes(definition.id) && exposures[definition.id]?.workMs > 0);
  const [selected, setSelected] = useState('');
  const detailId = choices.some(choice => choice.id === selected) ? selected : choices[0]?.id;
  useEffect(() => {
    let current = true;
    setError(false);
    setSnapshot(null);
    const refresh = attempt > 0 && loadedAttempt.current !== attempt;
    loadedAttempt.current = attempt;
    void client.benchmarks(roundId, refresh).then(value => { if (current) setSnapshot(value); }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [client, roundId, attempt]);
  useEffect(() => {
    let held = false;
    const down = (event: KeyboardEvent) => {
      if (event.code !== 'KeyB' || blocked || event.ctrlKey || event.altKey || event.metaKey || event.repeat || event.isComposing || held || document.hidden || !document.hasFocus()) return;
      held = true;
      const control = error ? retry.current : category.current;
      if (control) { event.preventDefault(); control.focus(); }
    };
    const up = (event: KeyboardEvent) => { if (event.code === 'KeyB') held = false; };
    const clear = () => { held = false; };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', clear);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); window.removeEventListener('blur', clear); };
  }, [blocked, error]);
  const controlKey = (event: ReactKeyboardEvent<HTMLElement>) => {
    event.stopPropagation();
    if (['Escape', 'Tab'].includes(event.code)) {
      event.preventDefault();
      panel.current?.closest<HTMLElement>('main')?.focus({ preventScroll: true });
    } else if ((event.repeat || event.nativeEvent.isComposing) && ['Enter', 'NumpadEnter', 'Space'].includes(event.code)) event.preventDefault();
  };
  const playerValue = (id: string) => id === 'score' ? round.score : exposures[id]?.workMs > 0 ? exposures[id].clean * 60000 / exposures[id].workMs : undefined;
  return <section ref={panel} className="performance-benchmarks" aria-labelledby="benchmarks-title">
    <header className="benchmark-heading"><h2 id="benchmarks-title">PERFORMANCE BENCHMARKS</h2>
      {(!blocked && (error || (snapshot && choices.length > 0))) && <p>{error ? 'B · Retry options' : 'B · Categories'} · Esc / Tab · Back</p>}
    </header>
    <div className="benchmark-panel">
      {error ? <p role="status">Benchmarks unavailable or updating. <button ref={retry} onKeyDown={controlKey} onClick={() => setAttempt(value => value + 1)} disabled={blocked}>Retry <kbd>Enter</kbd></button></p>
        : !snapshot ? <p role="status">Loading benchmarks…</p> : <div className="benchmark-grid">
          {['score', 'formula', 'shortcut'].filter(id => id === 'score' || exposures[id]?.workMs > 0).map(id => <Distribution key={id} metric={snapshot.metrics.find(metric => metric.id === id)!} value={playerValue(id)} />)}
          <section className="benchmark-detail">
            {choices.length > 0 && <label>CATEGORIES<select ref={category} value={detailId ?? ''} disabled={blocked} onKeyDown={controlKey} onChange={event => setSelected(event.target.value)}>{choices.map(choice => <option key={choice.id} value={choice.id}>{choice.label}</option>)}</select></label>}
            {detailId ? <Distribution metric={snapshot.metrics.find(metric => metric.id === detailId)!} value={playerValue(detailId)} /> : <p>No categories played.</p>}
          </section>
        </div>}
    </div>
  </section>;
}

function Distribution({ metric, value }: { metric: BenchmarkMetric; value: number | undefined }) {
  const clipId = useId().replaceAll(':', '');
  if (metric.count < BENCHMARK_MIN_SAMPLES) return <section className="benchmark-card"><h3>{metric.label}</h3><strong className="benchmark-building">BENCHMARK BUILDING</strong><p>{metric.count} / {BENCHMARK_MIN_SAMPLES} results</p>{value !== undefined && <small>Your result: {formatValue(value, metric.unit)} {metric.unit}</small>}</section>;
  if (value === undefined) return <section className="benchmark-card"><h3>{metric.label}</h3><p>Not played this round.</p></section>;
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
    <small><span className="benchmark-marker-key">● YOUR ROUND</span></small>
  </section>;
}
