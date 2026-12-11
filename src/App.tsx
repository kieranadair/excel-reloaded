import { RunIntroduction } from './components/RunPresentation';
import { challengeHeadlines } from './presentation/challenge-headlines';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type RoundEvent, type RoundState } from './game/round';
import { createSession, sessionReducer, sessionPlayback } from './game/session';
import { ArcadeMenu } from './components/ArcadeMenu';
import { InputHints } from './components/InputHints';
import { characters, type CharacterId } from './presentation/character';
import { createCharacterReactions, type CharacterReaction } from './presentation/character-reactions';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';
import { backgroundPresets, advanceBackground, backgroundRenderLimits, type BackgroundSelection, type BackgroundReaction } from './presentation/backgrounds';
import { AnimatedScore } from './components/AnimatedScore';
import { createArcadeAudio } from './presentation/audio';
import { loadPreferences, savePreferences } from './presentation/preferences';

const GO_DISPLAY_MS = 350;

function formatClock(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}

function RoundOverlay({ state, characterId, reducedEffects, onResume }: {
  state: RoundState;
  characterId: CharacterId;
  reducedEffects: boolean;
  onResume: () => void;
}) {
  if (!['paused', 'results'].includes(state.phase)) return null;

  return (
    <section className={`round-overlay overlay-${state.phase}`} aria-label="Round controls">
      <div className="overlay-card">
        {state.phase === 'paused' && <>
          <p className="eyebrow">TAKE A BREATHER</p>
          <h1>ROUND<br /><span>PAUSED</span></h1>
          <p>Your time and progress are waiting for you.</p>
          <button className="primary-button" onClick={onResume}>Resume <span aria-hidden="true">↗</span></button>
          <p className="overlay-note">A three-second countdown gets you back in.</p>
        </>}
        {state.phase === 'results' && <>
          <p className="eyebrow">ROUND COMPLETE</p>
          <h1>TIME<span> UP!</span></h1>
          <p className="result-score">{state.score.toLocaleString('en-US')}</p>
          <div className="results-character">
            <ArcadeAvatar characterId={characterId} action="idle" actionId={0} award={0} streak={0} reducedEffects={reducedEffects} paused={false} />
            <strong>{characters[characterId].name}</strong>
          </div>
          <dl className="result-stats">
            <div><dt>COMPLETED</dt><dd>{state.completions}</dd></div>
            <div><dt>ERRORS</dt><dd>{state.errors}</dd></div>
            <div><dt>TIMEOUTS</dt><dd>{state.timeouts}</dd></div>
          </dl>
          <p className="replay-prompt">PLAY AGAIN <kbd>Enter</kbd></p>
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

export function WorkbookRibbon({ state, completed }: { state: RoundState; completed: boolean }) {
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
      <div className="dialog-options" role="radiogroup" aria-label={dialog.optionsLabel ?? 'Paste attribute'}>
        {dialog.options.map(option => <div role="radio" aria-checked={option === selected} className={option === selected ? 'dialog-option-selected' : ''} key={option}><span aria-hidden="true">{option === selected ? '◉' : '○'}</span>{option}</div>)}
      </div>
      <p>Use the displayed option key, then press Enter.</p>
      <div className="dialog-confirm">Enter to confirm</div>
    </section>
  );
}

export function ScriptedSheet({ state, completed }: { state: RoundState; completed: boolean }) {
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
      <div className="sheet-heading"><span>{sheet.heading}</span></div>
      <WorkbookRibbon state={state} completed={completed} />
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{frame?.formula ?? sheet.formula}</strong></div>
      <div className={`sheet-table-wrap${appearance.grouped ? ' sheet-grouped' : ''}${dialogOpen ? ' dialog-open' : ''}`}>
        <PromptDialog state={state} />
        {appearance.grouped && <div className="sheet-group-marker" style={{ top: `${((Math.min(...selection) + 1) / (rows.length + 1)) * 100}%`, height: `${((Math.max(...selection) - Math.min(...selection) + 1) / (rows.length + 1)) * 100}%` }} aria-label="Detail rows grouped"><span>−</span></div>}
        <table className={`${appearance.gridlines === false ? ' sheet-no-gridlines' : ''}${appearance.frozen ? ' sheet-frozen' : ''}`} data-column-fitted={sheet.columnWidth ? completed : undefined}>
          {sheet.columnWidth ? <colgroup><col style={{ width: `${100 - (completed ? sheet.columnWidth.after : sheet.columnWidth.before)}%` }} /><col style={{ width: `${completed ? sheet.columnWidth.after : sheet.columnWidth.before}%` }} /></colgroup> : <colgroup>
            <col style={{ width: columnCount >= 3 ? '34%' : columnCount === 2 ? '42%' : '54%' }} />
            {Array.from({ length: columnCount }, (_, column) => <col key={column} />)}
          </colgroup>}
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
                      appearance.referenceCells?.some(cell => cell.row === index && cell.column === column) ? 'reference-cell' : '',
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
      {completed && <div className="sheet-change" aria-live="polite">
        <span className="sheet-change-label">APPLIED</span>
        <strong>+{state.lastAward.toLocaleString('en-US')} points</strong>
        <span>{sheet.successMessage ?? (sheet.columnWidth ? 'Column widened · values revealed.' : 'Action applied · take in the change.')}</span>
      </div>}
      <div className="sheet-tabs">{tabs.map(tab => <span key={tab} className={tab === activeTab ? 'sheet-tab-active' : 'sheet-tab'} aria-current={tab === activeTab ? 'page' : undefined}>▦ {tab}</span>)}<span aria-hidden="true">+</span></div>
    </section>
  );
}

export default function App() {
  const [session, setSession] = useState(() => createSession());
  const sessionRef = useRef(session);
  const state = session.round;
  const [musicTitle, setMusicTitle] = useState('Acid Breaks');
  const [preferences, setPreferences] = useState(loadPreferences);
  const { reducedEffects, musicEnabled, soundsEnabled } = preferences;
  const audioRef = useRef<ReturnType<typeof createArcadeAudio> | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<CharacterReaction>({ action: 'idle', id: 0 });
  const [characterReactions] = useState(createCharacterReactions);
  const [background, setBackground] = useState<BackgroundSelection>({ presetId: 'fractal-overdose', paletteIndex: 0 });
  const backgroundRotationMsRef = useRef(0);
  const backgroundReactionIdRef = useRef(0);
  const [backgroundReaction, setBackgroundReaction] = useState<BackgroundReaction | null>(null);
  const [errorVisible, setErrorVisible] = useState(false);
  const [celebration, setCelebration] = useState<{ text: string; completion: number; kind: 'streak' | 'run'; bonus: number } | null>(null);
  const lastTimeRef = useRef(performance.now());
  const seenMissesRef = useRef(0);
  const seenCompletionRef = useRef(0);

  const selectedSceneLabel = backgroundPresets.find(preset => preset.id === background.presetId)?.label;

  const dispatch = useCallback((event: RoundEvent) => {
    const previous = sessionRef.current.round;
    const previousSession = sessionRef.current;
    const nextSession = sessionReducer(previousSession, event);
    const nextState = nextSession.round;
    const starting = previousSession.screen === 'selection' && nextSession.screen === 'round';
    if (starting) {
      const track = audioRef.current?.startRound();
      if (track) setMusicTitle(track.title ?? 'Music');
      lastTimeRef.current = performance.now();
      setErrorVisible(false);
      setCelebration(null);
    }
    const reaction = starting ? characterReactions.reset() : characterReactions.observe(previous, nextState, nextSession.characterId);
    if (nextState.completions > previous.completions) {
      const milestone = nextState.milestones.find(item => item.kind === 'run') ?? nextState.milestones[0];
      backgroundReactionIdRef.current += 1;
      setBackgroundReaction({ id: backgroundReactionIdRef.current, kind: milestone?.kind ?? 'complete' });
      audioRef.current?.play(milestone?.kind ?? 'complete');
    } else if (nextState.errors > previous.errors || nextState.timeouts > previous.timeouts) {
      audioRef.current?.play('miss');
    } else if (nextState.acceptedKeys.length > previous.acceptedKeys.length) {
      audioRef.current?.play('accepted');
    }
    if (reaction) setAvatarFeedback(reaction);
    if (starting) {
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
    sessionRef.current = nextSession;
    setSession(nextSession);
  }, [characterReactions]);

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
      const current = sessionRef.current;
      if (event.target instanceof HTMLElement && event.target.closest('.header-controls') && ['Enter', 'Space'].includes(event.code)) return;
      if ((current.screen === 'round' && ['playing', 'success', 'countdown'].includes(current.round.phase)) || ['Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(event.code)) event.preventDefault();
      syncTime();
      dispatch({ type: 'keyDown', code: event.code, key: event.key, repeat: event.repeat, isComposing: event.isComposing });
    };
    const keyUp = (event: KeyboardEvent) => {
      if (['playing', 'success', 'countdown'].includes(sessionRef.current.round.phase)) event.preventDefault();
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
    setCelebration({ text: milestone.text, kind: milestone.kind, completion: state.completions, bonus: milestone.bonus });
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
    audioRef.current?.setPlayback({ musicEnabled, soundsEnabled, ...sessionPlayback(session) });
  }, [preferences, musicEnabled, soundsEnabled, session.screen, state.phase, state.countdownKind]);

  const togglePreference = (key: keyof typeof preferences) => {
    audioRef.current?.unlock();
    setPreferences(value => ({ ...value, [key]: !value[key] }));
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

  return (
    <div className={`game-shell${reducedEffects ? ' reduced-effects' : ''}${state.phase === 'paused' || state.phase === 'countdown' ? ' presentation-paused' : ''}`}>
      <ArcadeBackdrop presetId={background.presetId} paletteIndex={background.paletteIndex} reaction={backgroundReaction} reducedEffects={reducedEffects} paused={session.screen === 'round' && state.phase !== 'playing' && state.phase !== 'success'} />
      <header className="site-header">
        <div className="brand" aria-label="ExcelReloaded">Excel<span>Reloaded</span><small>EXCEL AT FULL THROTTLE</small></div>
        <nav className="header-controls" aria-label="Game controls">
          <button onClick={() => { setBackground(value => advanceBackground(value)); (document.activeElement as HTMLElement | null)?.blur(); }} aria-label="Change background scene" title={selectedSceneLabel}>Scene: {selectedSceneLabel}</button>
          <button onClick={() => togglePreference('reducedEffects')} aria-pressed={reducedEffects}>FX: {reducedEffects ? 'REDUCED' : 'FULL'}</button>
          <button onClick={() => togglePreference('musicEnabled')} title={`Track: ${musicTitle}`} aria-pressed={musicEnabled}>Music: {musicEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={() => togglePreference('soundsEnabled')} aria-pressed={soundsEnabled}>Sounds: {soundsEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={pause} disabled={!activeRound}>Pause <span className="keyboard-hint" aria-hidden="true">ESC</span></button>
        </nav>
      </header>
      {session.screen !== 'round' && <ArcadeMenu screen={session.screen} mode={session.mode} characterId={session.characterId} reducedEffects={reducedEffects} />}
      {session.screen === 'round' && <main className="play-area">
        <div className="arena" data-phase={state.phase} data-prompt-kind={state.prompt.kind} data-difficulty={state.difficulty} data-run-award={state.lastRunAward}>
          <div className="left-column">
            <ScriptedSheet state={state} completed={successfulSheet} />
            <section className="command-panel" aria-label="Current prompt" data-prompt-id={state.prompt.id} data-input-kind={state.prompt.kind} data-family={state.prompt.family} data-variant-id={state.prompt.variantId}>
              <div className="command-content">
              <p className="challenge-headline">{challengeHeadlines[state.prompt.id] ?? state.prompt.title}</p>
              <h2>{state.prompt.title}</h2>
              <InputHints prompt={state.prompt} acceptedKeys={state.acceptedKeys} heldCodes={state.heldCodes} blockedCodes={state.blockedCodes} completed={successfulSheet} />
              <p className="input-instruction">{successfulSheet ? 'Complete!' : state.prompt.instruction}</p>
              <div className="prompt-deadline" role="progressbar" aria-label="Prompt time remaining" aria-valuemin={0} aria-valuemax={state.prompt.deadlineMs / 1000} aria-valuenow={Math.ceil(state.promptRemainingMs / 1000)}>
                <div style={{ transform: `scaleX(${promptTimeFraction})` }} />
              </div>
              <div className="deadline-label"><span>EXECUTION WINDOW</span><span>{(state.promptRemainingMs / 1000).toFixed(1)}s</span></div>
              </div>
            </section>
          </div>
          <div className="right-column">
            <section className="score-panel" aria-label="Round score">
              <div className="score-label">SCORE</div>
              <AnimatedScore score={state.score} reducedEffects={reducedEffects} paused={state.phase === 'paused' || state.phase === 'countdown'} />
              <div className="round-stats">
                <div><span>STREAK / MULTI</span><strong>{state.streak} / {state.multiplier}×</strong></div>
                <div><span>ROUND</span><strong className="round-clock">{formatClock(state.roundRemainingMs)}</strong></div>
              </div>
              <div className="live-stat-row"><span>{state.completions} COMPLETED</span></div>
            </section>
            <ArcadeAvatar characterId={session.characterId} reaction={avatarFeedback} run={state.themedRun} runBonus={state.lastRunAward} action={avatarFeedback.action} actionId={avatarFeedback.id} award={state.lastAward + state.lastRunAward} streak={state.streak} reducedEffects={reducedEffects} paused={state.phase === 'paused' || state.phase === 'countdown'} />
          </div>
          <RoundOverlay state={state} characterId={session.characterId} reducedEffects={reducedEffects} onResume={resumeRound} />
        </div>
      </main>}
      {session.screen === 'round' && (state.phase === 'countdown' || (state.phase === 'playing' && state.roundRemainingMs > (state.options.durationMs ?? 90_000) - GO_DISPLAY_MS)) && <div className="arcade-countdown" role="status" aria-live="assertive">
        <span>{state.phase === 'countdown' ? Math.max(1, Math.ceil(state.countdownRemainingMs / 1000)) : 'GO!'}</span>
      </div>}
      {session.screen === 'round' && <RunIntroduction suppressed={Boolean(celebration)} run={state.themedRun} phase={state.phase} bonus={state.lastRunAward} />}
      {session.screen === 'round' && celebration && state.phase === 'success' && <div key={celebration.completion} className="screen-celebration" data-kind={celebration.kind} aria-hidden="true">{celebration.text}{celebration.kind === 'run' && <small>FLAWLESS RUN · +{celebration.bonus.toLocaleString('en-US')} BONUS</small>}</div>}
      {errorVisible && activeRound && <div key={state.errors + state.timeouts} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
