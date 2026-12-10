import { useCallback, useEffect, useRef, useState } from 'react';
import { createRound, roundReducer, type RoundEvent, type RoundState } from './game/round';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';

const preferenceStorageKey = 'cellrush.preferences';
const layouts = [
  { id: 'focus', name: 'A · Focus stack', description: 'Keys above the sheet' },
  { id: 'split', name: 'B · Split deck', description: 'Keys beside the result column · chosen layout' },
  { id: 'dock', name: 'C · Sheet dock', description: 'Keys below the sheet' },
] as const;
type Layout = typeof layouts[number]['id'];
const streakCallouts: Record<number, string> = {
  5: 'HOT STREAK!',
  10: 'MODEL MAYHEM!',
  20: 'KEYBOARD OVERDRIVE!',
  30: 'UNSTOPPABLE!',
  50: 'EXCEL LEGEND!',
};

function initialLayout(): Layout {
  const requested = new URLSearchParams(window.location.search).get('layout');
  return layouts.find(layout => layout.id === requested)?.id ?? 'split';
}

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
    <section className={`round-overlay overlay-${state.phase}`} aria-label="Round controls">
      <div className="overlay-card">
        {state.phase === 'ready' && <>
          <p className="eyebrow">WINDOWS KEYS / SOLO SCORE ATTACK</p>
          <h1>READY TO<br /><span>RUSH?</span></h1>
          <p>Make the move. Light up the sheet.<br />90 seconds. Massive points.</p>
          <button className="primary-button" onClick={onStart}>Start Round <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">Hold chords together. Follow arrows in order.<br />Faster is better. Escape pauses the round.</p>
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

type RibbonNumberFormat = 'currency' | 'percentage' | 'number';
const ribbonFormats: Partial<Record<string, { id: RibbonNumberFormat; label: string }>> = {
  'currency-format': { id: 'currency', label: 'Currency' },
  'percentage-format': { id: 'percentage', label: 'Percentage' },
  'number-format': { id: 'number', label: 'Number' },
};

function WorkbookRibbon({ state, completed }: { state: RoundState; completed: boolean }) {
  const currentFormat = ribbonFormats[state.prompt.id];
  const milestone = state.prompt.milestones?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);


  return (
    <div className={`workbook-ribbon${completed ? ' ribbon-applied' : ''}`} role="region" aria-label="Excel ribbon illustration" data-active-format={currentFormat?.id}>
      <div className="ribbon-tabs"><span>File</span><strong>Home</strong><span>Insert</span><span>Formulas</span><span className="ribbon-caption">WORKBOOK VIEW</span></div>
      {state.prompt.ribbon && <div className="ribbon-keytips" aria-live="polite">{milestone?.label ?? state.prompt.ribbon.initialLabel}</div>}
      <div className="ribbon-groups" aria-hidden="true">
        {state.prompt.ribbon && <div className="ribbon-group"><div className="ribbon-tools">{state.prompt.ribbon.tools.map(tool => <span key={tool.label} className={`ribbon-tool${state.acceptedKeys.length >= tool.afterStep ? ' ribbon-target' : ''}`}>{tool.label}</span>)}</div><span className="ribbon-group-label">Cells</span></div>}
        <div className="ribbon-group ribbon-font"><div className="ribbon-tools"><span className="ribbon-font-name">Aptos <span>⌄</span></span><span className="ribbon-font-size">11</span><span className="ribbon-tool ribbon-bold">B</span><span className="ribbon-tool ribbon-italic">I</span><span className="ribbon-tool ribbon-underline">U</span></div><span className="ribbon-group-label">Font</span></div>
        <div className="ribbon-group ribbon-number"><div className="ribbon-tools"><span className="ribbon-format-name">{completed && currentFormat ? currentFormat.label : 'General'} <span>⌄</span></span>{[{ id: 'currency', label: '$' }, { id: 'percentage', label: '%' }, { id: 'number', label: '0.00' }].map(format => <span className={`ribbon-tool${currentFormat?.id === format.id ? ' ribbon-target' : ''}`} key={format.id}>{format.label}</span>)}</div><span className="ribbon-group-label">Number</span></div>
      </div>
    </div>
  );
}

function ScriptedSheet({ state, completed }: { state: RoundState; completed: boolean }) {
  const { sheet } = state.prompt;
  const frame = sheet.frames?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const selection = frame?.selection ?? sheet.selection;
  const firstSelectedRow = Math.min(...selection) + 2;
  const lastSelectedRow = Math.max(...selection) + 2;
  const selectedAddress = sheet.columnWidth ? 'B:B' : firstSelectedRow === lastSelectedRow ? `B${firstSelectedRow}` : `B${firstSelectedRow}:B${lastSelectedRow}`;

  return (
    <section className="sheet-panel" aria-label="Spreadsheet illustration">
      <div className="sheet-heading"><span>{sheet.heading}</span><span className="live-tag">LIVE</span></div>
      <WorkbookRibbon state={state} completed={completed} />
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{frame?.formula ?? sheet.formula}</strong></div>
      <table data-column-fitted={sheet.columnWidth ? completed : undefined}>
        {sheet.columnWidth && <colgroup><col style={{ width: `${100 - (completed ? sheet.columnWidth.after : sheet.columnWidth.before)}%` }} /><col style={{ width: `${completed ? sheet.columnWidth.after : sheet.columnWidth.before}%` }} /></colgroup>}
        <thead><tr><th scope="col">A / METRIC</th><th scope="col" className={sheet.columnWidth ? 'selected-column' : ''}>B / FY25</th></tr></thead>
        <tbody>
          {sheet.rows.map((row, index) => {
            const selected = selection.includes(index);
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
        <strong>{completed ? `+${state.lastAward.toLocaleString('en-US')} points` : 'Watch the selected cells'}</strong>
        <span>{completed ? (sheet.successMessage ?? (sheet.columnWidth ? 'Column widened · values revealed.' : 'Format applied · take in the change.')) : 'The sheet illustrates your keyboard move.'}</span>
      </div>
      <div className="sheet-tabs"><span>▦ FORECAST</span><span aria-hidden="true">+</span></div>
    </section>
  );
}

export default function App() {
  const [state, setState] = useState(() => createRound());
  const [reducedEffects, setReducedEffects] = useState(loadReducedEffects);
  const [errorVisible, setErrorVisible] = useState(false);
  const [layout, setLayout] = useState<Layout>(initialLayout);
  const [celebration, setCelebration] = useState<{ text: string; completion: number } | null>(null);
  const stateRef = useRef(state);
  const lastTimeRef = useRef(performance.now());
  const seenErrorsRef = useRef(0);
  const seenCompletionRef = useRef(0);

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
      dispatch({ type: 'keyDown', code: event.code, key: event.key, repeat: event.repeat, isComposing: event.isComposing });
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
    if (state.completions === seenCompletionRef.current) return;
    seenCompletionRef.current = state.completions;
    const text = streakCallouts[state.streak];
    if (state.completions === 0 || !text) {
      setCelebration(null);
      return;
    }
    setCelebration({ text, completion: state.completions });
    const timeout = window.setTimeout(() => setCelebration(null), 1_050);
    return () => window.clearTimeout(timeout);
  }, [state.completions, state.streak]);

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
    setCelebration(null);
    dispatch({ type: 'start' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const resumeRound = () => {
    lastTimeRef.current = performance.now();
    dispatch({ type: 'resume' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const chooseLayout = (nextLayout: Layout) => {
    if (nextLayout === layout) return;
    pause();
    setCelebration(null);
    setLayout(nextLayout);
    const address = new URL(window.location.href);
    address.searchParams.set('layout', nextLayout);
    window.history.replaceState(null, '', address);
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const successfulSheet = state.phase === 'success' || (['paused', 'countdown'].includes(state.phase) && state.successRemainingMs > 0);
  const activeRound = ['playing', 'success', 'countdown'].includes(state.phase);
  const promptTimeFraction = Math.max(0, Math.min(1, state.promptRemainingMs / state.prompt.deadlineMs));
  const statusMessage = state.phase === 'success'
    ? `APPLIED · +${state.lastAward.toLocaleString('en-US')}`
    : errorVisible ? 'MISS · CORRECT PROGRESS KEPT' : state.phase === 'playing' ? 'MAKE YOUR MOVE' : '90 SECONDS. MAKE THEM COUNT.';

  return (
    <div className={`game-shell${reducedEffects ? ' reduced-effects' : ''}`} data-layout={layout}>
      <ArcadeBackdrop />
      <header className="site-header">
        <div className="brand" aria-label="Cell Rush">CELL<span>RUSH</span><small>EXCEL AT FULL THROTTLE</small></div>
        <nav className="header-controls" aria-label="Game controls">
          <button onClick={() => setReducedEffects(value => !value)} aria-pressed={reducedEffects}>FX: {reducedEffects ? 'REDUCED' : 'FULL'}</button>
          <button onClick={pause} disabled={!activeRound}>Pause <span className="keyboard-hint" aria-hidden="true">ESC</span></button>
        </nav>
      </header>
      <main className="play-area">
        <section className="layout-comparison" aria-label="Compare play layouts">
          <div className="comparison-heading"><span className="eyebrow">FIND YOUR FOCUS</span><span>Try a layout. Switching pauses your round.</span></div>
          <div className="layout-options">{layouts.map(option => <button key={option.id} data-layout-choice={option.id} aria-pressed={layout === option.id} onClick={() => chooseLayout(option.id)}><strong>{option.name}</strong><span>{option.description}</span></button>)}</div>
        </section>
        <div className="arena" data-phase={state.phase} data-layout={layout} data-prompt-kind={state.prompt.kind}>
          <div className="left-column">
            <ScriptedSheet state={state} completed={successfulSheet} />
            <section className="command-panel" aria-label="Current prompt" data-prompt-id={state.prompt.id} data-input-kind={state.prompt.kind}>
              <div className="eyebrow">YOUR MOVE / {state.prompt.kind !== 'chord' ? 'FOLLOW IN ORDER' : 'HOLD TOGETHER'}</div>
              <h2>{state.prompt.title}</h2>
              <div className={`key-hints${state.prompt.kind === 'formula' ? ' formula-hints' : ''}`} aria-label="Required keys">
                {state.prompt.keys.map((key, index) => (
                  <div className={`key-group${key.character ? ' character-group' : ''}`} key={`${index}-${key.code}`}>
                    {index > 0 && !key.character && <span className="key-join" aria-hidden="true">{state.prompt.kind !== 'chord' ? '→' : '+'}</span>}
                    <kbd data-code={key.code} data-character={key.character} data-chord={key.chord?.join('+')} aria-current={state.prompt.kind !== 'chord' && index === state.acceptedKeys.length ? 'step' : undefined} className={successfulSheet || (state.prompt.kind !== 'chord' ? index < state.acceptedKeys.length : state.acceptedKeys.includes(key.code)) ? 'key-accepted' : ''}>{key.label}</kbd>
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
              <div className="power-line"><span>PLAYER 01</span><div className="power-bars" aria-hidden="true" /></div>
              <div className="score-label">SCORE</div>
              <div className="score-total" aria-label={`Score ${state.score}`}>{state.score.toLocaleString('en-US', { minimumIntegerDigits: 6 })}</div>
              <div className="round-stats">
                <div><span>STREAK / MULTI</span><strong>{state.streak} / {state.multiplier}×</strong></div>
                <div><span>ROUND</span><strong className="round-clock">{formatClock(state.roundRemainingMs)}</strong></div>
              </div>
              <div className="live-stat-row"><span>{state.completions} COMPLETED</span><span>BEST STREAK {state.bestStreak}</span></div>
            </section>
            <ArcadeAvatar celebrating={state.phase === 'success'} award={state.lastAward} />
          </div>
          <footer className="round-ticker"><span>{statusMessage}</span><span>{successfulSheet ? 'TAKE IN THE MOVE · NEXT PROMPT IN A MOMENT' : `${state.errors} ERRORS / ${state.timeouts} TIMEOUTS`}</span></footer>
          <RoundOverlay state={state} onStart={startRound} onResume={resumeRound} />
        </div>
        <p className="platform-note"><span>WINDOWS KEYBOARD</span> Chords: hold together. Arrows: press in order. <span>NO SKIP. ALL SPEED.</span></p>
      </main>
      {celebration && state.phase === 'success' && <div key={celebration.completion} className="screen-celebration" aria-hidden="true">{celebration.text}</div>}
      {errorVisible && activeRound && <div key={state.errors} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
