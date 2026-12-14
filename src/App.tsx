import { PerformanceBenchmarks } from './components/PerformanceBenchmarks';
import { Top100Qualification } from './components/Top100Qualification';
import { RESULTS_REVEAL_MS } from './game/results';
import { Leaderboard, SharedResult } from './components/Leaderboard';
import { useSharedResults } from './presentation/use-shared-results';
import { PivotPresentation } from './components/PivotPresentation';
import { RunIntroduction } from './components/RunPresentation';
import { challengeHeadlines } from './presentation/challenge-headlines';
import { useCallback, useEffect, useRef, useState } from 'react';
import { type RoundState } from './game/round';
import { createSession, sessionReducer, sessionPlayback, type SessionEvent } from './game/session';
import { ArcadeMenu } from './components/ArcadeMenu';
import { InputHints } from './components/InputHints';
import { ResultsScreen } from './components/ResultsScreen';
import { createCharacterReactions, type CharacterReaction } from './presentation/character-reactions';
import { createAnnouncer, type AnnouncerCallout } from './presentation/announcer';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';
import { advanceBackground, backgroundRenderLimits, type BackgroundSelection, type BackgroundReaction } from './presentation/backgrounds';
import { StreakProgress } from './components/StreakProgress';
import { AnimatedScore } from './components/AnimatedScore';
import { createArcadeAudio } from './presentation/audio';
import { loadSoloHistory, saveSoloHistory } from './presentation/solo-history-storage';
import { loadPreferences, savePreferences } from './presentation/preferences';

const GO_DISPLAY_MS = 350;

function formatClock(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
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
  const { sheet, dialog, pivot } = state.prompt;
  const dialogOpen = (dialog && state.acceptedKeys.length >= dialog.afterStep && state.acceptedKeys.length < dialog.untilStep)
    || (pivot && !completed && state.acceptedKeys.length >= pivot.dialogAfterStep && state.acceptedKeys.length < pivot.confirmationStep);
  const frame = sheet.frames?.filter(cue => cue.afterStep <= state.acceptedKeys.length).at(-1);
  const appearance = { ...(completed ? sheet.appearance?.after : sheet.appearance?.before), ...frame?.appearance };
  const selection = frame?.selection ?? sheet.selection;
  const rows = completed ? sheet.afterRows ?? sheet.rows : frame?.rows ?? sheet.rows;
  const columnCount = Math.max(1, ...rows.map(row => 1 + (row.extraCells?.length ?? 0)));
  const selectedColumns = appearance.selectionMode === 'rows'
    ? Array.from({ length: columnCount }, (_, index) => index)
    : appearance.selectedColumns ?? [0];
  const columnHeadings = (completed ? sheet.afterColumnHeadings ?? sheet.columnHeadings : sheet.columnHeadings) ?? Array.from({ length: columnCount }, (_, index) => `${String.fromCharCode(66 + index)} / ${index === 0 ? 'FY25' : `FY${25 + index}`}`);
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
  const tabs = (completed ? sheet.afterTabs ?? sheet.tabs : sheet.tabs) ?? ['FORECAST'];
  const activeTab = appearance.activeTab ?? tabs[0];
  const traceRows = appearance.traceRows ?? [];
  const selectedRow = selection[0] ?? 0;
  const traceRowY = (row: number) => ((row + 1.5) / (rows.length + 1)) * 100;
  const traceMarkerId = `trace-arrow-${state.prompt.id}`;

  return (
    <section className="sheet-panel" aria-label="Spreadsheet illustration">
      <div className="sheet-heading"><span>{sheet.heading}</span></div>
      <WorkbookRibbon state={state} completed={completed} />
      <div className="formula-bar"><span>{selectedAddress} · SELECTED RANGE</span><strong>{appearance.editing && <span className="sheet-edit-mode">EDIT · </span>}{frame?.formula ?? sheet.formula}</strong></div>
      <div className={`sheet-table-wrap${appearance.grouped ? ' sheet-grouped' : ''}${dialogOpen ? ' dialog-open' : ''}`}>
        <PivotPresentation state={state} completed={completed} />
        <PromptDialog state={state} />
        {appearance.grouped && <div className="sheet-group-marker" style={{ top: `${((Math.min(...selection) + 1) / (rows.length + 1)) * 100}%`, height: `${((Math.max(...selection) - Math.min(...selection) + 1) / (rows.length + 1)) * 100}%` }} aria-label="Detail rows grouped"><span>−</span></div>}
        <table className={`${appearance.gridlines === false ? ' sheet-no-gridlines' : ''}${appearance.frozen ? ' sheet-frozen' : ''}`} data-column-fitted={sheet.columnWidth ? completed : undefined}>
          {sheet.columnWidth ? <colgroup><col style={{ width: `${100 - (completed ? sheet.columnWidth.after : sheet.columnWidth.before)}%` }} /><col style={{ width: `${completed ? sheet.columnWidth.after : sheet.columnWidth.before}%` }} /></colgroup> : <colgroup>
            <col style={{ width: columnCount >= 3 ? '34%' : columnCount === 2 ? '42%' : '54%' }} />
            {Array.from({ length: columnCount }, (_, column) => <col key={column} />)}
          </colgroup>}
          <thead><tr><th scope="col">{(completed ? sheet.afterRowHeading ?? sheet.rowHeading : sheet.rowHeading) ?? 'A / METRIC'}{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>{columnHeadings.map((heading, column) => <th scope="col" key={column} className={sheet.columnWidth || (appearance.selectionMode === 'columns' && selectedColumns.includes(column)) ? 'selected-column' : ''}>{heading}{appearance.filter && <span className="sheet-filter" aria-label="Filter available">▾</span>}</th>)}</tr></thead>
          <tbody>
            {rows.map((row, index) => {
              if (appearance.hiddenRows?.includes(index)) return null;
              const rowSelected = appearance.selectionMode === 'columns' || selection.includes(index);
              const cells = [{ before: row.before, after: row.after }, ...(row.extraCells ?? [])];
              return (
                <tr key={`${state.prompt.id}-${index}`}>
                  <th scope="row" className={rowSelected && appearance.selectionMode === 'rows' ? 'selected-row-label' : ''}>{row.label}</th>
                  {cells.map((cell, column) => {
                    const selected = appearance.selectedCells
                      ? appearance.selectedCells.some(cell => cell.row === index && cell.column === column)
                      : rowSelected && selectedColumns.includes(column);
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
      {(appearance.frozen || (appearance.trace && traceRows.length > 0)) && <div className="sheet-state-cue">{appearance.frozen ? 'FROZEN · HEADER ROW + METRIC COLUMN' : appearance.trace === 'precedents' ? 'PRECEDENTS · INPUTS → FORMULA' : 'DEPENDENTS · VALUE → FORMULAS'}</div>}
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
  const [session, setSession] = useState(() => createSession({}, loadSoloHistory()));
  const sessionRef = useRef(session);
  const shared = useSharedResults(session);
  const [qualificationDone, setQualificationDone] = useState<string | null>(null);
  const qualifying = Boolean(session.screen === 'round' && session.round.phase === 'results' && shared.receipt?.qualified && shared.receipt.editCapability && qualificationDone !== shared.receipt.id);
  const resultsBlockedRef = useRef(false);
  resultsBlockedRef.current = qualifying || shared.pending;
  const completeQualification = useCallback(() => {
    setLeaderboardOpen(false);
    setQualificationDone(shared.receipt?.id ?? null);
    (document.activeElement as HTMLElement | null)?.blur();
  }, [shared.receipt?.id]);
  const [leaderboardOpen, setLeaderboardOpen] = useState(false);
  const leaderboardOpenRef = useRef(false);
  leaderboardOpenRef.current = leaderboardOpen;
  const [historySaved, setHistorySaved] = useState(true);
  const state = session.round;
  const [musicTitle, setMusicTitle] = useState('Acid Breaks');
  const [preferences, setPreferences] = useState(loadPreferences);
  const { musicEnabled, soundsEnabled } = preferences;
  const audioRef = useRef<ReturnType<typeof createArcadeAudio> | null>(null);
  const [avatarFeedback, setAvatarFeedback] = useState<CharacterReaction>({ action: 'idle', id: 0 });
  const [characterReactions] = useState(createCharacterReactions);
  const [announcer] = useState(createAnnouncer);
  const [background, setBackground] = useState<BackgroundSelection>({ presetId: 'fractal-overdose', paletteIndex: 0 });
  const backgroundRotationMsRef = useRef(0);
  const backgroundReactionIdRef = useRef(0);
  const [backgroundReaction, setBackgroundReaction] = useState<BackgroundReaction | null>(null);
  const [errorVisible, setErrorVisible] = useState(false);
  const [celebration, setCelebration] = useState<AnnouncerCallout | null>(null);
  const lastTimeRef = useRef(performance.now());
  const seenMissesRef = useRef(0);


  const dispatch = useCallback((event: SessionEvent) => {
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
    const reaction = starting ? characterReactions.reset() : nextSession.visible ? characterReactions.observe(previous, nextState, nextSession.characterId) : null;
    if (event.type === 'blur') {
      setCelebration(null);
      setBackgroundReaction(null);
      setAvatarFeedback(characterReactions.reset());
      setErrorVisible(false);
    }
    if (nextSession.visible && nextState.completions > previous.completions) {
      setCelebration(announcer.callout(nextState));
      const milestone = nextState.milestones.find(item => item.kind === 'run') ?? nextState.milestones[0];
      backgroundReactionIdRef.current += 1;
      setBackgroundReaction({ id: backgroundReactionIdRef.current, kind: milestone?.kind ?? 'complete' });
      audioRef.current?.play(milestone?.kind ?? 'complete');
    } else if (nextSession.visible && (nextState.errors > previous.errors || nextState.timeouts > previous.timeouts)) {
      audioRef.current?.play('miss');
    } else if (nextSession.visible && nextState.acceptedKeys.length > previous.acceptedKeys.length) {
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
  }, [announcer, characterReactions]);

  const syncTime = useCallback(() => {
    const now = performance.now();
    const elapsedMs = now - lastTimeRef.current;
    lastTimeRef.current = now;
    if (elapsedMs > 0) dispatch({ type: 'tick', elapsedMs });
  }, [dispatch]);

  const focusLost = useCallback(() => {
    syncTime();
    dispatch({ type: 'blur' });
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
      if (leaderboardOpenRef.current || resultsBlockedRef.current) return;
      if (event.target instanceof HTMLElement && event.target.closest('.shared-results')) return;
      const current = sessionRef.current;
      if (event.target instanceof HTMLElement && event.target.closest('.header-controls') && ['Enter', 'Space'].includes(event.code)) return;
      const activeGameplay = current.screen === 'round' && ['playing', 'success', 'countdown'].includes(current.round.phase);
      const showingResults = current.screen === 'round' && current.round.phase === 'results';
      if (!activeGameplay && event.code === 'KeyL' && !event.repeat) {
        event.preventDefault();
        setLeaderboardOpen(true);
        return;
      }
      const menuKey = ['Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(event.code);
      if (activeGameplay || (!showingResults && menuKey) || event.code === 'Enter') event.preventDefault();
      syncTime();
      dispatch({ type: 'keyDown', code: event.code, key: event.key, repeat: event.repeat, isComposing: event.isComposing });
    };
    const keyUp = (event: KeyboardEvent) => {
      if (['playing', 'success', 'countdown'].includes(sessionRef.current.round.phase)) event.preventDefault();
      syncTime();
      dispatch({ type: 'keyUp', code: event.code });
    };
    const focusReturned = () => {
      if (document.hidden || !document.hasFocus()) return;
      syncTime();
      dispatch({ type: 'focus' });
    };
    const visibilityChanged = () => {
      if (document.hidden) focusLost();
      else focusReturned();
    };
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', focusLost);
    window.addEventListener('focus', focusReturned);
    document.addEventListener('visibilitychange', visibilityChanged);
    return () => {
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', focusLost);
      window.removeEventListener('focus', focusReturned);
      document.removeEventListener('visibilitychange', visibilityChanged);
    };
  }, [dispatch, focusLost, syncTime]);

  useEffect(() => {
    const misses = state.errors + state.timeouts;
    if (misses === seenMissesRef.current) return;
    seenMissesRef.current = misses;
    if (misses === 0 || !session.visible) return;
    setErrorVisible(true);
    const timeout = window.setTimeout(() => setErrorVisible(false), 300);
    return () => window.clearTimeout(timeout);
  }, [state.errors, state.timeouts]);

  useEffect(() => {
    if (!celebration) return;
    const timeout = window.setTimeout(() => setCelebration(null), 1_050);
    return () => window.clearTimeout(timeout);
  }, [celebration]);

  useEffect(() => {
    const audio = createArcadeAudio();
    audioRef.current = audio;
    return () => { audio.dispose(); audioRef.current = null; };
  }, []);

  useEffect(() => {
    savePreferences(preferences);
    audioRef.current?.setPlayback({ musicEnabled, soundsEnabled, ...sessionPlayback(session) });
  }, [preferences, musicEnabled, soundsEnabled, session.screen, session.visible, state.phase]);

  useEffect(() => {
    setHistorySaved(saveSoloHistory(session.history));
  }, [session.history]);

  const togglePreference = (key: keyof typeof preferences) => {
    audioRef.current?.unlock();
    setPreferences(value => ({ ...value, [key]: !value[key] }));
    (document.activeElement as HTMLElement | null)?.blur();
  };

  const successfulSheet = state.phase === 'success';
  const activeRound = ['playing', 'success', 'countdown'].includes(state.phase);
  const promptTimeFraction = Math.max(0, Math.min(1, state.promptRemainingMs / state.prompt.deadlineMs));

  return (
    <div className={`game-shell${!session.visible || state.phase === 'countdown' ? ' presentation-paused' : ''}`}>
      <ArcadeBackdrop presetId={background.presetId} paletteIndex={background.paletteIndex} reaction={backgroundReaction} paused={!session.visible || (session.screen === 'round' && state.phase !== 'playing' && state.phase !== 'success')} />
      <header className="site-header">
        <div className="brand" aria-label="EXCELRELOADED">EXCEL<span>RELOADED</span><small>EXCEL AT FULL THROTTLE</small></div>
        <nav className="header-controls" aria-label="Game controls">
          <button disabled={qualifying || shared.pending || (session.screen === 'round' && state.phase !== 'results')} onClick={() => setLeaderboardOpen(true)}>Top 100 · L</button>
          <button onClick={() => togglePreference('musicEnabled')} title={`Track: ${musicTitle}`} aria-pressed={musicEnabled}>Music: {musicEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={() => togglePreference('soundsEnabled')} aria-pressed={soundsEnabled}>Sounds: {soundsEnabled ? 'ON' : 'OFF'}</button>
        </nav>
      </header>
      {session.screen !== 'round' && <ArcadeMenu screen={session.screen} mode={session.mode} characterId={session.characterId} />}
      {session.screen === 'round' && state.phase !== 'results' && <main className="play-area">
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
              <AnimatedScore score={state.score} paused={!session.visible || state.phase === 'countdown'} />
              <div className="round-stats">
                <div><span>CLEAN STREAK</span><strong>{state.lastStreakAward ? 5 : state.streak % 5} / 5</strong><StreakProgress streak={state.streak} awarded={state.lastStreakAward > 0} /></div>
                <div><span>ROUND</span><strong className="round-clock">{formatClock(state.roundRemainingMs)}</strong></div>
              </div>
              <div className="live-stat-row"><span>{state.completions} COMPLETED</span></div>
            </section>
            <ArcadeAvatar characterId={session.characterId} reaction={avatarFeedback} run={state.themedRun} runBonus={state.lastRunAward} award={state.lastAward + state.lastRunAward + state.lastStreakAward} streak={state.streak} paused={!session.visible || state.phase === 'countdown'} />
          </div>
        </div>
      </main>}
      {session.screen === 'round' && state.phase === 'results' && <ResultsScreen state={state} history={session.history} historySaved={historySaved} replayReady={!qualifying && !shared.pending} benchmarks={<PerformanceBenchmarks key={session.roundId} client={shared.client} round={state} accepted={shared.status === 'accepted'} />} sharedResult={<SharedResult key={session.roundId} receipt={shared.receipt} status={shared.status} />} characterId={session.characterId} elapsedMs={session.resultsElapsedMs} paused={!session.visible} />}
      {session.screen === 'round' && (state.phase === 'countdown' || (state.phase === 'playing' && state.roundRemainingMs > (state.options.durationMs ?? 90_000) - GO_DISPLAY_MS)) && <div className="arcade-countdown" role="status" aria-live="assertive">
        <span>{state.phase === 'countdown' ? Math.max(1, Math.ceil(state.countdownRemainingMs / 1000)) : 'GO!'}</span>
      </div>}
      {session.screen === 'round' && <RunIntroduction suppressed={Boolean(celebration)} run={state.themedRun} phase={state.phase} bonus={state.lastRunAward} />}
      {session.screen === 'round' && celebration && state.phase === 'success' && <div key={celebration.completion} className="screen-celebration" data-kind={celebration.kind} aria-hidden="true">{celebration.text}{celebration.detail && <span className="announcer-detail">{celebration.detail}</span>}<small>{celebration.kind === 'run' ? 'FLAWLESS RUN' : 'FIVE CLEAN'} · +{celebration.bonus.toLocaleString('en-US')} BONUS</small></div>}
      {qualifying && shared.receipt && session.resultsElapsedMs >= RESULTS_REVEAL_MS && <Top100Qualification key={shared.receipt.id} client={shared.client} receipt={shared.receipt} characterId={session.characterId} onComplete={completeQualification} />}
      {!qualifying && leaderboardOpen && <Leaderboard client={shared.client} onClose={() => { setLeaderboardOpen(false); (document.activeElement as HTMLElement | null)?.blur(); }} />}
      {errorVisible && activeRound && <div key={state.errors + state.timeouts} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
