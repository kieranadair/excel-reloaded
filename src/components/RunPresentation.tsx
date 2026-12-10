import { useEffect, useRef, useState } from 'react';
import type { RoundPhase, ThemedRun } from '../game/types';
import './run-presentation.css';

export function RunIntroduction({ run, phase, bonus, suppressed }: { run: ThemedRun | null; phase: RoundPhase; bonus: number; suppressed: boolean }) {
  const runKey = run ? `${run.theme.id}:${run.entryIds.join(',')}` : null;
  const previousRun = useRef<string | null>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (runKey === previousRun.current) return;
    previousRun.current = runKey;
    setVisible(runKey !== null);
    if (!runKey) return;
    const timeout = window.setTimeout(() => setVisible(false), 1350);
    return () => window.clearTimeout(timeout);
  }, [runKey]);
  useEffect(() => {
    if (phase === 'paused' || phase === 'countdown' || phase === 'results' || phase === 'ready' || suppressed) setVisible(false);
  }, [phase, suppressed]);
  if (!run || !visible || !run.flawless || suppressed || bonus > 0 || (phase !== 'playing' && phase !== 'success')) return null;
  return <div className="run-introduction" role="status">
    <strong>{run.theme.label}</strong>
    <span>Complete {run.entryIds.length} related moves without a mistake.</span>
    <small>Fill the ring · +{run.basePoints.toLocaleString('en-US')} bonus</small>
  </div>;
}

export function RunProgress({ run, bonus }: { run: ThemedRun; bonus: number }) {
  const total = run.entryIds.length;
  const completed = run.completed;
  const awarded = bonus > 0;
  return <div className={`run-progress${awarded ? ' run-awarded' : ''}${run.flawless ? '' : ' run-broken'}`} role="status" aria-label="Themed run" data-run-id={run.theme.id} data-run-step={run.index + 1} data-run-size={total} data-flawless={run.flawless} data-run-base={run.basePoints}>
    <div className="run-badge">
      <span>{run.theme.label}</span>
      <strong>{completed} / {total}</strong>
      <small>{awarded ? `BONUS HIT! +${bonus.toLocaleString('en-US')}` : run.flawless ? `CLEAN RUN · +${run.basePoints.toLocaleString('en-US')} BONUS` : 'BONUS LOST · KEEP GOING'}</small>
    </div>
    <svg className="run-halo" viewBox="0 0 120 120" role="progressbar" aria-label="Successful moves in themed run" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
      <circle className="run-halo-track" cx="60" cy="60" r="55" />
      <circle className="run-halo-fill" cx="60" cy="60" r="55" pathLength="100" strokeDasharray={`${completed / total * 100} 100`} />
    </svg>
    {awarded && <div className="run-bonus-burst" aria-hidden="true">✦</div>}
  </div>;
}
