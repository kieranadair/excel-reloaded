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
    if (phase === 'countdown' || phase === 'results' || phase === 'ready' || suppressed) setVisible(false);
  }, [phase, suppressed]);
  if (!run || !visible || !run.flawless || suppressed || bonus > 0 || (phase !== 'playing' && phase !== 'success')) return null;
  return <div className="run-introduction" role="status">
    <strong>{run.theme.label}</strong>
    <span>Complete {run.entryIds.length} related moves without a mistake.</span>
    <small>Fill the ring · +{run.basePoints.toLocaleString('en-US')} bonus</small>
  </div>;
}

export function RunProgress({ run, bonus }: { run: ThemedRun | null | undefined; bonus: number }) {
  const previousRun = useRef(run);
  const [collapsedRun, setCollapsedRun] = useState<ThemedRun | null>(null);
  useEffect(() => {
    const previous = previousRun.current;
    previousRun.current = run;
    if (run) setCollapsedRun(null);
    else if (previous && previous.completed < previous.entryIds.length) setCollapsedRun({ ...previous, flawless: false });
  }, [run]);
  const displayedRun = run ?? collapsedRun;
  if (!displayedRun) return null;
  const total = displayedRun.entryIds.length;
  const completed = displayedRun.flawless ? displayedRun.completed : 0;
  const awarded = Boolean(run) && bonus > 0;
  return <div className={`run-progress${awarded ? ' run-awarded' : ''}${displayedRun.flawless ? '' : ' run-broken'}`} role="status" aria-label="Themed run" data-run-id={displayedRun.theme.id} data-run-step={displayedRun.index + 1} data-run-size={total} data-flawless={displayedRun.flawless} data-run-base={displayedRun.basePoints}>
    <div className="run-badge">
      <span>{displayedRun.theme.label}</span>
      {displayedRun.flawless && !awarded && <span className="run-objective">GET ALL {total}</span>}
      <strong>{completed} / {total}</strong>
      <small>{awarded ? `BONUS HIT! +${bonus.toLocaleString('en-US')}` : displayedRun.flawless ? `CLEAN RUN · +${displayedRun.basePoints.toLocaleString('en-US')} BONUS` : 'RING BROKEN'}</small>
    </div>
    <svg className="run-halo" onAnimationEnd={event => { if (event.animationName === 'run-halo-collapse') setCollapsedRun(null); }} viewBox="0 0 120 120" role="progressbar" aria-label="Successful moves in themed run" aria-valuemin={0} aria-valuemax={total} aria-valuenow={completed}>
      <circle className="run-halo-track" cx="60" cy="60" r="55" />
      <circle className="run-halo-fill" cx="60" cy="60" r="55" pathLength="100" strokeDasharray={`${completed / total * 100} 100`} />
    </svg>
    {awarded && <div className="run-bonus-burst" aria-hidden="true">✦</div>}
  </div>;
}
