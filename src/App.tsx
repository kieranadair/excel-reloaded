import { useCallback, useEffect, useRef, useState } from 'react';
import { createRound, roundReducer, type RoundEvent, type RoundState } from './game/round';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';

const preferenceStorageKey = 'cellrush.preferences';

function loadReducedEffects(): boolean {
  try {
    const preferences = JSON.parse(localStorage.getItem(preferenceStorageKey) ?? 'null');
    if (typeof preferences?.reducedEffects === 'boolean') return preferences.reducedEffects;
  } catch {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatClock(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}

function RoundOverlay({ state, onStart, onResume }: {
  state: RoundState;
  onStart: () => void;
  onResume: () => void;
}) {
  if (state.phase === 'playing' || state.phase === 'success') return null;

  return (
    <section className="round-overlay" aria-label="Round controls">
      <div className="overlay-card">
        {state.phase === 'ready' && <>
          <p className="eyebrow">WINDOWS KEYS / SOLO SCORE ATTACK</p>
          <h1>READY TO<br /><span>RUSH?</span></h1>
          <p>Make the move. Light up the sheet.<br />90 seconds. Massive points.</p>
          <button className="primary-button" onClick={onStart}>Start Round <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">Follow the visible keys. Hold chords together.<br />Faster is better. Escape pauses the round.</p>
        </>}
        {state.phase === 'paused' && <>
          <p className="eyebrow">TAKE A BREATHER</p>
          <h1>ROUND<br /><span>PAUSED</span></h1>
          <p>Your time and progress are waiting for you.</p>
          <button className="primary-button" onClick={onResume}>Resume <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">A three-second countdown gets you back in.</p>
        </>}
        {state.phase === 'countdown' && <>
          <p className="eyebrow">HANDS ON THE KEYS</p>
          <div className="countdown-number" aria-live="assertive">{Math.max(1, Math.ceil(state.countdownRemainingMs / 1000))}</div>
          <p>Get ready to rush.</p>
        </>}
        {state.phase === 'results' && <>
          <p className="eyebrow">ROUND COMPLETE</p>
          <h1>TIME<span> UP!</span></h1>
          <p className="result-score">{state.score.toLocaleString('en-US')}</p>
          <dl className="result-stats">
            <div><dt>COMPLETED</dt><dd>{state.completions}</dd></div>
            <div><dt>BEST STREAK</dt><dd>{state.bestStreak}</dd></div>
            <div><dt>ERRORS</dt><dd>{state.errors}</dd></div>
            <div><dt>TIMEOUTS</dt><dd>{state.timeouts}</dd></div>
          </dl>
          <button className="primary-button" onClick={onStart}>Replay <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">Unfinished prompts earn no points.<br />One more round. One faster run.</p>
        </>}
      </div>
    </section>
  );
}

function ScriptedSheet({ state, completed }: { state: RoundState; completed: boolean }) {
  const { sheet } = state.prompt;
  const firstSelectedRow = Math.min(...sheet.selection) + 2;
  const lastSelectedRow = Math.max(...sheet.selection) + 2;
  const selectedAddress = firstSelectedRow === lastSelectedRow ? `B${firstSelectedRow}` : `B${firstSelectedRow}:B${lastSelectedRow}`;

  return (
    <section className="sheet-panel" aria-label="Spreadsheet illustration">
      <div className="sheet-heading"><span>{sheet.heading}</span><span className="live-tag">LIVE</span></div>
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{sheet.formula}</strong></div>
      <table>
        <thead><tr><th scope="col">A / METRIC</th><th scope="col">B / FY25</th></tr></thead>
        <tbody>
          {sheet.rows.map((row, index) => {
            const selected = sheet.selection.includes(index);
            const changed = completed && selected;
            return (
              <tr key={`${state.prompt.id}-${index}`}>
                <th scope="row">{row.label}</th>
                <td className={`${selected ? 'selected-cell' : ''}${changed ? ' changed-cell' : ''}`}>
                  <span>{changed ? row.after : row.before}</span>
                  {changed && <span className="cell-spark" aria-hidden="true">✦</span>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="sheet-change" aria-live="polite">
        <span className="sheet-change-label">{completed ? 'APPLIED' : 'YOUR NEXT MOVE'}</span>
        <strong>{completed ? state.prompt.title : 'Follow the keys below'}</strong>
        <span>{completed ? `+${state.lastAward.toLocaleString('en-US')} points · look at the highlighted cells` : 'Turn keyboard practice into muscle memory.'}</span>
      </div>
      <div className="sheet-tabs"><span>▦ FORECAST</span><span aria-hidden="true">+</span></div>
    </section>
  );
}

export default function App() {
  const [state, setState] = useState(() => createRound());
  const [reducedEffects, setReducedEffects] = useState(loadReducedEffects);
  const [errorVisible, setErrorVisible] = useState(false);
  const stateRef = useRef(state);
  const lastTimeRef = useRef(performance.now());
  const seenErrorsRef = useRef(0);

  const dispatch = useCallback((event: RoundEvent) => {
    const nextState = roundReducer(stateRef.current, event);
    stateRef.current = nextState;
    setState(nextState);
  }, []);

  const syncTime = useCallback(() => {
    const now = performance.now();
    const elapsedMs = now - lastTimeRef.current;
    lastTimeRef.current = now;
    if (elapsedMs > 0) dispatch({ type: 'tick', elapsedMs });
  }, [dispatch]);

  const pause = useCallback(() => {
    syncTime();
    dispatch({ type: 'pause' });
  }, [dispatch, syncTime]);

  useEffect(() => {
    let frameId = 0;
    let lastRenderedAt = performance.now();
    const frame = (now: number) => {
      if (now - lastRenderedAt >= 30) {
        syncTime();
        lastRenderedAt = now;
      }
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [syncTime]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      const phase = stateRef.current.phase;
      if (event.code === 'Escape' && ['playing', 'success', 'countdown'].includes(phase)) {
        event.preventDefault();
        pause();
        return;
      }
      if (!['playing', 'success', 'countdown'].includes(phase)) return;
      event.preventDefault();
      syncTime();
      dispatch({ type: 'keyDown', code: event.code, repeat: event.repeat });
    };
    const keyUp = (event: KeyboardEvent) => {
      if (['playing', 'success', 'countdown'].includes(stateRef.current.phase)) event.preventDefault();
      syncTime();
      dispatch({ type: 'keyUp', code: event.code });
    };
    const visibilityChanged = () => {
      if (document.hidden) pause();
    };
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [dispatch, pause, syncTime]);

  useEffect(() => {
    if (state.errors === seenErrorsRef.current) return;
    seenErrorsRef.current = state.errors;
    if (state.errors === 0) return;
    setErrorVisible(true);
    const timeout = window.setTimeout(() => setErrorVisible(false), 300);
    return () => window.clearTimeout(timeout);
  }, [state.errors]);

  useEffect(() => {
    try {
      localStorage.setItem(preferenceStorageKey, JSON.stringify({ reducedEffects }));
    } catch {
      return;
    }
  }, [reducedEffects]);

  const startRound = () => {
    lastTimeRef.current = performance.now();
    setErrorVisible(false);
    dispatch({ type: 'start' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const resumeRound = () => {
    lastTimeRef.current = performance.now();
    dispatch({ type: 'resume' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const successfulSheet = state.phase === 'success' || (['paused', 'countdown'].includes(state.phase) && state.successRemainingMs > 0);
  const activeRound = ['playing', 'success', 'countdown'].includes(state.phase);
  const promptTimeFraction = Math.max(0, Math.min(1, state.promptRemainingMs / state.prompt.deadlineMs));
  const statusMessage = state.phase === 'success'
    ? `APPLIED · +${state.lastAward.toLocaleString('en-US')}`
    : errorVisible ? 'MISS · CORRECT PROGRESS KEPT' : state.phase === 'playing' ? 'MAKE YOUR MOVE' : '90 SECONDS. MAKE THEM COUNT.';

  return (
    <div className={`game-shell${reducedEffects ? ' reduced-effects' : ''}`}>
      <ArcadeBackdrop />
      <header className="site-header">
        <div className="brand" aria-label="Cell Rush">CELL<span>RUSH</span><small>EXCEL AT FULL THROTTLE</small></div>
        <nav className="header-controls" aria-label="Game controls">
          <button onClick={() => setReducedEffects(value => !value)} aria-pressed={reducedEffects}>FX: {reducedEffects ? 'REDUCED' : 'FULL'}</button>
          <button onClick={pause} disabled={!activeRound}>Pause <span className="keyboard-hint" aria-hidden="true">ESC</span></button>
        </nav>
      </header>
      <main className="play-area">
        <div className="arena" data-phase={state.phase}>
          <div className="left-column">
            <ScriptedSheet state={state} completed={successfulSheet} />
            <section className="command-panel" aria-label="Current prompt" data-prompt-id={state.prompt.id}>
              <div className="eyebrow">CHORD / HOLD TOGETHER</div>
              <h2>{state.prompt.title}</h2>
              <div className="key-hints" aria-label="Required keys">
                {state.prompt.keys.map((key, index) => (
                  <div className="key-group" key={key.code}>
                    {index > 0 && <span className="key-join" aria-hidden="true">+</span>}
                    <kbd data-code={key.code} className={successfulSheet || state.acceptedKeys.includes(key.code) ? 'key-accepted' : ''}>{key.label}</kbd>
                  </div>
                ))}
              </div>
              <p className="input-instruction">{successfulSheet ? 'COMPLETE · watch the highlighted cells.' : state.prompt.instruction}</p>
              <div className="prompt-deadline" role="progressbar" aria-label="Prompt time remaining" aria-valuemin={0} aria-valuemax={state.prompt.deadlineMs / 1000} aria-valuenow={Math.ceil(state.promptRemainingMs / 1000)}>
                <div style={{ transform: `scaleX(${promptTimeFraction})` }} />
              </div>
              <div className="deadline-label"><span>EXECUTION WINDOW</span><span>{(state.promptRemainingMs / 1000).toFixed(1)}s</span></div>
            </section>
          </div>
          <div className="right-column">
            <section className="score-panel" aria-label="Round score">
              <div className="power-line"><span>POWER LEVEL</span><strong>01</strong><span className="power-name">REDLINE</span><div className="power-bars" aria-hidden="true" /></div>
              <div className="score-label">SCORE</div>
              <div className="score-total" aria-label={`Score ${state.score}`}>{state.score.toLocaleString('en-US', { minimumIntegerDigits: 6 })}</div>
              <div className="round-stats">
                <div><span>STREAK / MULTIPLIER</span><strong>{state.streak} / {state.multiplier}×</strong></div>
                <div><span>ROUND</span><strong className="round-clock">{formatClock(state.roundRemainingMs)}</strong></div>
              </div>
              <div className="live-stat-row"><span>{state.completions} COMPLETED</span><span>BEST STREAK {state.bestStreak}</span></div>
            </section>
            <ArcadeAvatar celebrating={state.phase === 'success'} award={state.lastAward} />
          </div>
          <footer className="round-ticker"><span>{statusMessage}</span><span>{successfulSheet ? 'TAKE IN THE MOVE · NEXT PROMPT IN A MOMENT' : `${state.errors} ERRORS / ${state.timeouts} TIMEOUTS`}</span></footer>
          <RoundOverlay state={state} onStart={startRound} onResume={resumeRound} />
        </div>
        <p className="platform-note"><span>WINDOWS KEYBOARD</span> Keep the required keys held together. Any press order. <span>NO SKIP. ALL SPEED.</span></p>
      </main>
      {state.phase === 'success' && <div key={state.completions} className="screen-celebration" aria-hidden="true">{state.prompt.callout}</div>}
      {errorVisible && activeRound && <div key={state.errors} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
