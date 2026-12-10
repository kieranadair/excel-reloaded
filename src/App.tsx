import { useCallback, useEffect, useRef, useState } from 'react';
import { createRound, roundReducer, type RoundEvent, type RoundState } from './game/round';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';
import { backgroundPresets, advanceBackground, backgroundRenderLimits, type BackgroundSelection, type BackgroundReaction } from './presentation/backgrounds';
import { AnimatedScore } from './components/AnimatedScore';
import { createArcadeAudio } from './presentation/audio';
import { loadPreferences, savePreferences } from './presentation/preferences';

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
            <div><dt>CLEAN RUNS</dt><dd>{state.cleanRuns}</dd></div>
          </dl>
          <button className="primary-button" onClick={onStart}>Replay <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">Unfinished prompts earn no points.<br />Unfinished runs earn no bonus.</p>
        </>}
      </div>
    </section>
  );
}

type RibbonNumberFormat = 'currency' | 'percentage' | 'number' | 'accounting';
const ribbonFormats: Partial<Record<string, { id: RibbonNumberFormat; label: string }>> = {
  'currency-format': { id: 'currency', label: 'Currency' },
  'percentage-format': { id: 'percentage', label: 'Percentage' },
  'number-format': { id: 'number', label: 'Number' },
  'accounting-format': { id: 'accounting', label: 'Accounting' },
};

function WorkbookRibbon({ state, completed }: { state: RoundState; completed: boolean }) {
  const currentFormat = ribbonFormats[state.prompt.id];
  const milestone = state.prompt.milestones?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const menu = state.prompt.ribbon?.menu;
  const showMenu = menu && state.acceptedKeys.length >= menu.afterStep && state.acceptedKeys.length < menu.untilStep;


  return (
    <div className={`workbook-ribbon${completed ? ' ribbon-applied' : ''}`} role="region" aria-label="Excel ribbon illustration" data-active-format={currentFormat?.id}>
      <div className="ribbon-tabs"><span>File</span><strong>Home</strong><span>Insert</span><span>Formulas</span><span className="ribbon-caption">WORKBOOK VIEW</span></div>
      {state.prompt.ribbon && <div className="ribbon-keytips" aria-live="polite">{milestone?.label ?? state.prompt.ribbon.initialLabel}</div>}
      {showMenu && <div className="ribbon-menu" role="listbox" aria-label={menu.label}>{menu.options.map((option, index) => <span role="option" aria-selected={index === menu.selectedIndex} key={option}>{option}</span>)}</div>}
      <div className="ribbon-groups" aria-hidden="true">
        {state.prompt.ribbon && <div className="ribbon-group"><div className="ribbon-tools">{state.prompt.ribbon.tools.map(tool => <span key={tool.label} className={`ribbon-tool${state.acceptedKeys.length >= tool.afterStep ? ' ribbon-target' : ''}`}>{tool.label}</span>)}</div><span className="ribbon-group-label">Cells</span></div>}
        <div className="ribbon-group ribbon-font"><div className="ribbon-tools"><span className="ribbon-font-name">Aptos <span>⌄</span></span><span className="ribbon-font-size">11</span><span className="ribbon-tool ribbon-bold">B</span><span className="ribbon-tool ribbon-italic">I</span><span className="ribbon-tool ribbon-underline">U</span></div><span className="ribbon-group-label">Font</span></div>
        <div className="ribbon-group ribbon-number"><div className="ribbon-tools"><span className="ribbon-format-name">{completed && currentFormat ? currentFormat.label : 'General'} <span>⌄</span></span>{[{ id: 'currency', label: '$' }, { id: 'percentage', label: '%' }, { id: 'number', label: '0.00' }].map(format => <span className={`ribbon-tool${currentFormat?.id === format.id ? ' ribbon-target' : ''}`} key={format.id}>{format.label}</span>)}</div><span className="ribbon-group-label">Number</span></div>
      </div>
    </div>
  );
}

function PromptDialog({ state }: { state: RoundState }) {
  const dialog = state.prompt.dialog;
  if (!dialog || state.acceptedKeys.length < dialog.afterStep || state.acceptedKeys.length >= dialog.untilStep) return null;
  const selected = state.acceptedKeys.length >= dialog.selectionAfterStep ? dialog.selectedOption : dialog.initialOption;
  return (
    <section className="sheet-dialog" role="dialog" aria-label={dialog.title}>
      <h3>{dialog.title}</h3>
      <div className="dialog-options" role="radiogroup" aria-label="Paste attribute">
        {dialog.options.map(option => <div role="radio" aria-checked={option === selected} className={option === selected ? 'dialog-option-selected' : ''} key={option}><span aria-hidden="true">{option === selected ? '◉' : '○'}</span>{option}</div>)}
      </div>
      <p>Use the displayed option key, then press Enter.</p>
      <div className="dialog-confirm">Enter to confirm</div>
    </section>
  );
}

function ScriptedSheet({ state, completed }: { state: RoundState; completed: boolean }) {
  const { sheet, dialog } = state.prompt;
  const dialogOpen = dialog && state.acceptedKeys.length >= dialog.afterStep && state.acceptedKeys.length < dialog.untilStep;
  const frame = sheet.frames?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const appearance = { ...(completed ? sheet.appearance?.after : sheet.appearance?.before), ...frame?.appearance };
  const selection = frame?.selection ?? sheet.selection;
  const rows = completed ? sheet.afterRows ?? sheet.rows : sheet.rows;
  const columnCount = Math.max(1, ...rows.map(row => 1 + (row.extraCells?.length ?? 0)));
  const selectedColumns = appearance.selectionMode === 'rows'
    ? Array.from({ length: columnCount }, (_, index) => index)
    : appearance.selectedColumns ?? [0];
  const columnHeadings = sheet.columnHeadings ?? Array.from({ length: columnCount }, (_, index) => `${String.fromCharCode(66 + index)} / ${index === 0 ? 'FY25' : `FY${25 + index}`}`);
  const firstSelectedRow = Math.min(...selection) + 2;
  const lastSelectedRow = Math.max(...selection) + 2;
  const firstSelectedColumn = String.fromCharCode(66 + Math.min(...selectedColumns));
  const lastSelectedColumn = String.fromCharCode(66 + Math.max(...selectedColumns));
  const inferredAddress = sheet.columnWidth || appearance.selectionMode === 'columns'
    ? `${firstSelectedColumn}:${lastSelectedColumn}`
    : appearance.selectionMode === 'rows'
      ? `${firstSelectedRow}:${lastSelectedRow}`
      : firstSelectedRow === lastSelectedRow && firstSelectedColumn === lastSelectedColumn
        ? `${firstSelectedColumn}${firstSelectedRow}`
        : `${firstSelectedColumn}${firstSelectedRow}:${lastSelectedColumn}${lastSelectedRow}`;
  const selectedAddress = appearance.rangeAddress ?? inferredAddress;
  const tabs = sheet.tabs ?? ['FORECAST'];
  const activeTab = appearance.activeTab ?? tabs[0];
  const traceRows = appearance.traceRows ?? [];
  const selectedRow = selection[0] ?? 0;
  const traceRowY = (row: number) => ((row + 1.5) / (rows.length + 1)) * 100;
  const traceMarkerId = `trace-arrow-${state.prompt.id}`;

  return (
    <section className="sheet-panel" aria-label="Spreadsheet illustration">
      <div className="sheet-heading"><span>{sheet.heading}</span><span className="live-tag">LIVE</span></div>
      <WorkbookRibbon state={state} completed={completed} />
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{frame?.formula ?? sheet.formula}</strong></div>
      <div className={`sheet-table-wrap${appearance.grouped ? ' sheet-grouped' : ''}${dialogOpen ? ' dialog-open' : ''}`}>
        <PromptDialog state={state} />
        {appearance.grouped && <div className="sheet-group-marker" style={{ top: `${((Math.min(...selection) + 1) / (rows.length + 1)) * 100}%`, height: `${((Math.max(...selection) - Math.min(...selection) + 1) / (rows.length + 1)) * 100}%` }} aria-label="Detail rows grouped"><span>−</span></div>}
        <table className={`${appearance.gridlines === false ? ' sheet-no-gridlines' : ''}${appearance.frozen ? ' sheet-frozen' : ''}`} data-column-fitted={sheet.columnWidth ? completed : undefined}>
          {sheet.columnWidth && <colgroup><col style={{ width: `${100 - (completed ? sheet.columnWidth.after : sheet.columnWidth.before)}%` }} /><col style={{ width: `${completed ? sheet.columnWidth.after : sheet.columnWidth.before}%` }} /></colgroup>}
          <thead><tr><th scope="col">A / METRIC{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>{columnHeadings.map((heading, column) => <th scope="col" key={column} className={sheet.columnWidth || (appearance.selectionMode === 'columns' && selectedColumns.includes(column)) ? 'selected-column' : ''}>{heading}{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, index) => {
              const rowSelected = appearance.selectionMode === 'columns' || selection.includes(index);
              const cells = [{ before: row.before, after: row.after }, ...(row.extraCells ?? [])];
              return (
                <tr key={`${state.prompt.id}-${index}`}>
                  <th scope="row" className={rowSelected && appearance.selectionMode === 'rows' ? 'selected-row-label' : ''}>{row.label}</th>
                  {cells.map((cell, column) => {
                    const selected = rowSelected && selectedColumns.includes(column);
                    const changed = completed && selected;
                    const outline = appearance.outline && selected;
                    const className = [
                      selected ? 'selected-cell' : '', changed ? 'changed-cell' : '',
                      appearance.bold && selected ? 'sheet-bold' : '',
                      outline && index === Math.min(...selection) ? 'outline-top' : '',
                      outline && index === Math.max(...selection) ? 'outline-bottom' : '',
                      outline && column === Math.min(...selectedColumns) ? 'outline-left' : '',
                      outline && column === Math.max(...selectedColumns) ? 'outline-right' : '',
                    ].filter(Boolean).join(' ');
                    return <td key={column} className={className}><span>{completed ? cell.after : cell.before}</span>{changed && <span className="cell-spark" aria-hidden="true">✦</span>}</td>;
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
        {appearance.trace && traceRows.length > 0 && <svg className="sheet-traces" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={appearance.trace === 'precedents' ? 'Input cells point to the selected formula' : 'Selected value points to dependent formulas'}>
          <defs><marker id={traceMarkerId} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" /></marker></defs>
          {traceRows.map(row => {
            const fromY = traceRowY(appearance.trace === 'precedents' ? row : selectedRow);
            const toY = traceRowY(appearance.trace === 'precedents' ? selectedRow : row);
            return <path key={row} d={`M65 ${fromY} C51 ${fromY}, 51 ${toY}, 78 ${toY}`} markerEnd={`url(#${traceMarkerId})`} />;
          })}
        </svg>}
      </div>
      {(appearance.frozen || appearance.trace) && <div className="sheet-state-cue">{appearance.frozen ? 'FROZEN · HEADER ROW + METRIC COLUMN' : appearance.trace === 'precedents' ? 'PRECEDENTS · INPUTS → FORMULA' : 'DEPENDENTS · VALUE → FORMULAS'}</div>}
      <div className="sheet-change" aria-live="polite">
        <span className="sheet-change-label">{completed ? 'APPLIED' : 'YOUR NEXT MOVE'}</span>
        <strong>{completed ? `+${state.lastAward.toLocaleString('en-US')} points` : 'Watch the selected cells'}</strong>
        <span>{completed ? (sheet.successMessage ?? (sheet.columnWidth ? 'Column widened · values revealed.' : 'Action applied · take in the change.')) : 'The sheet illustrates your keyboard move.'}</span>
      </div>
      <div className="sheet-tabs">{tabs.map(tab => <span key={tab} className={tab === activeTab ? 'sheet-tab-active' : 'sheet-tab'} aria-current={tab === activeTab ? 'page' : undefined}>▦ {tab}</span>)}<span aria-hidden="true">+</span></div>
    </section>
  );
}

export default function App() {
  const [state, setState] = useState(() => createRound());
  const [preferences, setPreferences] = useState(loadPreferences);
  const { reducedEffects, musicEnabled, soundsEnabled } = preferences;
  const audioRef = useRef<ReturnType<typeof createArcadeAudio> | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<{ action: 'idle' | 'input' | 'success' | 'miss' | 'milestone'; id: number }>({ action: 'idle', id: 0 });
  const [background, setBackground] = useState<BackgroundSelection>({ presetId: 'fractal-overdose', paletteIndex: 0 });
  const backgroundRotationMsRef = useRef(0);
  const backgroundReactionIdRef = useRef(0);
  const [backgroundReaction, setBackgroundReaction] = useState<BackgroundReaction | null>(null);
  const [errorVisible, setErrorVisible] = useState(false);
  const [celebration, setCelebration] = useState<{ text: string; completion: number; kind: 'streak' | 'run' } | null>(null);
  const stateRef = useRef(state);
  const lastTimeRef = useRef(performance.now());
  const seenMissesRef = useRef(0);
  const seenCompletionRef = useRef(0);

  const dispatch = useCallback((event: RoundEvent) => {
    const previous = stateRef.current;
    const nextState = roundReducer(previous, event);
    let action: typeof avatarFeedback.action | null = null;
    if (nextState.completions > previous.completions) {
      const milestone = nextState.milestones.find(item => item.kind === 'run') ?? nextState.milestones[0];
      action = milestone ? 'milestone' : 'success';
      backgroundReactionIdRef.current += 1;
      setBackgroundReaction({ id: backgroundReactionIdRef.current, kind: milestone?.kind ?? 'complete' });
      audioRef.current?.play(milestone?.kind ?? 'complete');
    } else if (nextState.errors > previous.errors || nextState.timeouts > previous.timeouts) {
      action = 'miss';
      audioRef.current?.play('miss');
    } else if (nextState.acceptedKeys.length > previous.acceptedKeys.length) {
      action = 'input';
      audioRef.current?.play('accepted');
    } else if (nextState.prompt !== previous.prompt || event.type === 'start') {
      action = 'idle';
    }
    if (action) setAvatarFeedback(value => ({ action, id: value.id + 1 }));
    if (event.type === 'start') {
      backgroundRotationMsRef.current = 0;
      setBackgroundReaction(null);
    } else {
      backgroundRotationMsRef.current += Math.max(0, previous.roundRemainingMs - nextState.roundRemainingMs);
      const rotations = Math.floor(backgroundRotationMsRef.current / backgroundRenderLimits.rotationMs);
      if (rotations > 0) {
        backgroundRotationMsRef.current %= backgroundRenderLimits.rotationMs;
        setBackground(value => advanceBackground(value, rotations));
      }
    }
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
    const misses = state.errors + state.timeouts;
    if (misses === seenMissesRef.current) return;
    seenMissesRef.current = misses;
    if (misses === 0) return;
    setErrorVisible(true);
    const timeout = window.setTimeout(() => setErrorVisible(false), 300);
    return () => window.clearTimeout(timeout);
  }, [state.errors, state.timeouts]);

  useEffect(() => {
    if (state.completions === seenCompletionRef.current) return;
    seenCompletionRef.current = state.completions;
    const milestone = state.milestones.find(event => event.kind === 'run') ?? state.milestones[0];
    if (state.completions === 0 || !milestone) {
      setCelebration(null);
      return;
    }
    setCelebration({ text: milestone.text, kind: milestone.kind, completion: state.completions });
    const timeout = window.setTimeout(() => setCelebration(null), 1_050);
    return () => window.clearTimeout(timeout);
  }, [state.completions, state.milestones]);

  useEffect(() => {
    const audio = createArcadeAudio();
    audioRef.current = audio;
    return () => { audio.dispose(); audioRef.current = null; };
  }, []);

  useEffect(() => {
    savePreferences(preferences);
    audioRef.current?.setPlayback({ musicEnabled, soundsEnabled, running: state.phase === 'playing' || state.phase === 'success' });
  }, [preferences, musicEnabled, soundsEnabled, state.phase]);

  const togglePreference = (key: keyof typeof preferences) => {
    audioRef.current?.unlock();
    setPreferences(value => ({ ...value, [key]: !value[key] }));
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const startRound = () => {
    audioRef.current?.unlock();
    audioRef.current?.restartMusic();
    lastTimeRef.current = performance.now();
    setErrorVisible(false);
    setCelebration(null);
    dispatch({ type: 'start' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const resumeRound = () => {
    audioRef.current?.unlock();
    lastTimeRef.current = performance.now();
    dispatch({ type: 'resume' });
    (document.activeElement as HTMLElement | null)?.blur();
  };
  const successfulSheet = state.phase === 'success' || (['paused', 'countdown'].includes(state.phase) && state.successRemainingMs > 0);
  const activeRound = ['playing', 'success', 'countdown'].includes(state.phase);
  const promptTimeFraction = Math.max(0, Math.min(1, state.promptRemainingMs / state.prompt.deadlineMs));
  const statusMessage = state.phase === 'success'
    ? `APPLIED · +${state.lastAward.toLocaleString('en-US')}${state.lastRunAward ? ` · RUN BONUS +${state.lastRunAward.toLocaleString('en-US')}` : ''}`
    : errorVisible ? 'MISS · CORRECT PROGRESS KEPT' : state.phase === 'playing' ? 'MAKE YOUR MOVE' : '90 SECONDS. MAKE THEM COUNT.';

  return (
    <div className={`game-shell${reducedEffects ? ' reduced-effects' : ''}${state.phase === 'paused' || state.phase === 'countdown' ? ' presentation-paused' : ''}`}>
      <ArcadeBackdrop presetId={background.presetId} paletteIndex={background.paletteIndex} reaction={backgroundReaction} reducedEffects={reducedEffects} paused={state.phase !== 'playing' && state.phase !== 'success'} />
      <header className="site-header">
        <div className="brand" aria-label="Cell Rush">CELL<span>RUSH</span><small>EXCEL AT FULL THROTTLE</small></div>
        <nav className="header-controls" aria-label="Game controls">
          <button onClick={() => { setBackground(value => advanceBackground(value)); (document.activeElement as HTMLElement | null)?.blur(); }} aria-label="Change background scene">Scene: {backgroundPresets.find(preset => preset.id === background.presetId)?.label}</button>
          <button onClick={() => togglePreference('reducedEffects')} aria-pressed={reducedEffects}>FX: {reducedEffects ? 'REDUCED' : 'FULL'}</button>
          <button onClick={() => togglePreference('musicEnabled')} aria-pressed={musicEnabled}>Music: {musicEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={() => togglePreference('soundsEnabled')} aria-pressed={soundsEnabled}>Sounds: {soundsEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={pause} disabled={!activeRound}>Pause <span className="keyboard-hint" aria-hidden="true">ESC</span></button>
        </nav>
      </header>
      <main className="play-area">
        <div className="arena" data-phase={state.phase} data-prompt-kind={state.prompt.kind} data-difficulty={state.difficulty} data-run-award={state.lastRunAward}>
          <div className="left-column">
            <ScriptedSheet state={state} completed={successfulSheet} />
            <section className="command-panel" aria-label="Current prompt" data-prompt-id={state.prompt.id} data-input-kind={state.prompt.kind} data-family={state.prompt.family} data-variant-id={state.prompt.variantId}>
              <div className="eyebrow">YOUR MOVE / {state.prompt.kind !== 'chord' ? 'FOLLOW IN ORDER' : 'HOLD TOGETHER'}</div>
              {state.themedRun && <div className="themed-run" role="status" aria-label="Themed run" data-run-id={state.themedRun.theme.id} data-run-step={state.themedRun.index + 1} data-run-size={state.themedRun.entryIds.length} data-flawless={state.themedRun.flawless} data-run-base={state.themedRun.basePoints}>
                <span>{state.themedRun.theme.label}</span>
                <strong>{state.themedRun.index + 1} / {state.themedRun.entryIds.length}</strong>
                <small>{state.lastRunAward > 0 ? `FLAWLESS · +${state.lastRunAward.toLocaleString('en-US')} BONUS` : state.themedRun.flawless ? `KEEP IT CLEAN · +${state.themedRun.basePoints.toLocaleString('en-US')} RUN BONUS` : 'BONUS LOST · KEEP YOUR PROMPT POINTS'}</small>
              </div>}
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
              <div className="deadline-label"><span>EXECUTION WINDOW · LEVEL {state.difficulty}</span><span>{(state.promptRemainingMs / 1000).toFixed(1)}s</span></div>
            </section>
          </div>
          <div className="right-column">
            <section className="score-panel" aria-label="Round score">
              <div className="power-line"><span>PLAYER 01</span><div className="power-bars" aria-hidden="true" /></div>
              <div className="score-label">SCORE</div>
              <AnimatedScore score={state.score} reducedEffects={reducedEffects} paused={state.phase === 'paused' || state.phase === 'countdown'} />
              <div className="round-stats">
                <div><span>STREAK / MULTI</span><strong>{state.streak} / {state.multiplier}×</strong></div>
                <div><span>ROUND</span><strong className="round-clock">{formatClock(state.roundRemainingMs)}</strong></div>
              </div>
              <div className="live-stat-row"><span>{state.completions} COMPLETED</span><span>BEST STREAK {state.bestStreak}</span><span>{state.cleanRuns} CLEAN RUNS</span></div>
            </section>
            <ArcadeAvatar action={avatarFeedback.action} actionId={avatarFeedback.id} award={state.lastAward + state.lastRunAward} streak={state.streak} reducedEffects={reducedEffects} paused={state.phase !== 'playing' && state.phase !== 'success'} />
          </div>
          <footer className="round-ticker"><span>{statusMessage}</span><span>{successfulSheet ? 'TAKE IN THE MOVE · NEXT PROMPT IN A MOMENT' : `${state.errors} ERRORS / ${state.timeouts} TIMEOUTS`}</span></footer>
          <RoundOverlay state={state} onStart={startRound} onResume={resumeRound} />
        </div>
        <p className="platform-note"><span>WINDOWS KEYBOARD</span> Chords: hold together. Arrows: press in order. <span>NO SKIP. ALL SPEED.</span></p>
      </main>
      {celebration && state.phase === 'success' && <div key={celebration.completion} className="screen-celebration" data-kind={celebration.kind} aria-hidden="true">{celebration.text}</div>}
      {errorVisible && activeRound && <div key={state.errors + state.timeouts} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
