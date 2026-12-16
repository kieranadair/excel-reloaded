import { PerformanceBenchmarks } from './components/PerformanceBenchmarks';
import { Top100Qualification } from './components/Top100Qualification';
import { RESULTS_REVEAL_MS } from './game/results';
import { Leaderboard, SharedResult } from './components/Leaderboard';
import { useSharedResults } from './presentation/use-shared-results';
import { ScriptedSheet } from './components/ScriptedSheet';
import { recordBattleResult, type BattleResult } from './game/battle';
import { FriendBattle } from './components/FriendBattle';
import { ComputerSeries } from './components/ComputerSeries';
import { RunIntroduction } from './components/RunPresentation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { createSession, sessionReducer, sessionPlayback, type SessionEvent } from './game/session';
import { Branding } from './components/Branding';
import { ArcadeMenu } from './components/ArcadeMenu';
import { CommandPanel } from './components/CommandPanel';
import { ResultsScreen } from './components/ResultsScreen';
import { createCharacterReactions, type CharacterReaction } from './presentation/character-reactions';
import { createAnnouncer, type AnnouncerCallout } from './presentation/announcer';
import { CharacterEntrance, type CharacterOrigin } from './components/CharacterEntrance';
import { ArcadeBackdrop } from './components/ArcadeBackdrop';
import { advanceBackground, backgroundRenderLimits, type BackgroundSelection, type BackgroundReaction } from './presentation/backgrounds';
import { StreakProgress } from './components/StreakProgress';
import { AnimatedScore } from './components/AnimatedScore';
import { createArcadeAudio } from './presentation/audio';
import { loadSoloHistory, saveSoloHistory } from './presentation/solo-history-storage';
import type { LeaderboardSnapshot } from './shared/results-contract';
import { ArcadeAvatar } from './components/ArcadeAvatar';
import { createCosmeticRandom } from './presentation/cosmetic-random';

const GO_DISPLAY_MS = 350;

function formatClock(milliseconds: number) {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
}

export default function App() {
  const [session, setSession] = useState(() => createSession({}, loadSoloHistory()));
  const sessionRef = useRef(session);
  const selectedCard = useRef<HTMLDivElement>(null);
  const [entranceRandom] = useState(createCosmeticRandom);
  const [entranceMove, setEntranceMove] = useState(0);
  const selectedActor = useRef<HTMLDivElement>(null);
  const [entranceOrigin, setEntranceOrigin] = useState<CharacterOrigin | null>(null);
  const shared = useSharedResults(session);
  const [qualificationDone, setQualificationDone] = useState<string | null>(null);
  const qualifying = Boolean(session.screen === 'round' && session.round.phase === 'results' && shared.receipt?.qualified && shared.receipt.editCapability && qualificationDone !== shared.receipt.id);
  const resultsBlockedRef = useRef(false);
  resultsBlockedRef.current = qualifying || shared.pending;
  const [publishedBoard, setPublishedBoard] = useState<{ snapshot: LeaderboardSnapshot; highlightId: string }>();
  const [historySaved, setHistorySaved] = useState(true);
  const [battleRecord, setBattleRecord] = useState({ wins: 0, losses: 0 });
  const battleFinished = useCallback((result: BattleResult) => setBattleRecord(record => recordBattleResult(record, result)), []);
  const [friendRecord, setFriendRecord] = useState({ wins: 0, losses: 0 });
  const friendFinished = useCallback((result: BattleResult) => setFriendRecord(record => recordBattleResult(record, result)), []);
  const [invitation, setInvitation] = useState(() => /^#battle=([a-f0-9]{32})$/.exec(location.hash)?.[1] ?? null);
  const state = session.round;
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
    const selecting = previousSession.screen === 'selection' && nextSession.screen === 'entrance';
    const starting = (previousSession.screen === 'entrance' && nextSession.screen === 'round') || (previousSession.screen === 'selection' && nextSession.screen === 'battle');
    if (selecting) {
      const actor = selectedActor.current?.getBoundingClientRect();
      const card = selectedCard.current?.getBoundingClientRect();
      setEntranceOrigin(actor ? { actor, card: card ?? null } : null);
      setEntranceMove(Math.floor(entranceRandom() * 6));
      audioRef.current?.unlock();
    }
    if (starting) {
      audioRef.current?.startRound();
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
  }, [announcer, characterReactions, entranceRandom]);

  const completeQualification = useCallback((heldCodes: string[]) => {
    dispatch({ type: 'qualificationSkipped', heldCodes });
    setQualificationDone(shared.receipt?.id ?? null);
    (document.activeElement as HTMLElement | null)?.blur();
  }, [dispatch, shared.receipt?.id]);

  const showPublishedBoard = useCallback((snapshot: LeaderboardSnapshot, heldCodes: string[]) => {
    if (!shared.receipt || sessionRef.current.screen !== 'round' || sessionRef.current.round.phase !== 'results') return;
    setPublishedBoard({ snapshot, highlightId: shared.receipt.id });
    setQualificationDone(shared.receipt.id);
    dispatch({ type: 'publishedScore', heldCodes });
  }, [dispatch, shared.receipt]);

  const leaveBattle = useCallback((selection: boolean) => {
    if (sessionRef.current.screen === 'friend-battle') {
      setInvitation(null);
      if (/^#battle=/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
    }
    dispatch({ type: 'leaveBattle', selection });
  }, [dispatch]);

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
      if (resultsBlockedRef.current) return;
      if (sessionRef.current.screen !== 'hall-of-fame' && event.target instanceof HTMLElement && event.target.closest('.shared-results')) return;
      const current = sessionRef.current;
      if (current.screen === 'battle' || current.screen === 'friend-battle') return;
      const activeGameplay = current.screen === 'round' && ['playing', 'success', 'countdown'].includes(current.round.phase);
      const showingResults = current.screen === 'round' && current.round.phase === 'results';
      const menuKey = ['Enter', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(event.code);
      if (activeGameplay || (!showingResults && current.screen !== 'hall-of-fame' && menuKey) || event.code === 'Enter' || event.code === 'Escape') event.preventDefault();
      syncTime();
      dispatch({ type: 'keyDown', code: event.code, key: event.key, repeat: event.repeat, isComposing: event.isComposing });
    };
    const keyUp = (event: KeyboardEvent) => {
      if (sessionRef.current.screen === 'battle' || sessionRef.current.screen === 'friend-battle') return;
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
    if (session.screen !== 'battle' && session.screen !== 'friend-battle') audioRef.current?.setPlayback(sessionPlayback(session));
  }, [session.screen, session.visible, state.phase]);

  useEffect(() => {
    setHistorySaved(saveSoloHistory(session.history));
  }, [session.history]);

  useEffect(() => {
    const controller = new AbortController();
    void fetch('/api/battle/status', { signal: controller.signal }).then(response => response.ok ? response.json() : null)
      .then(body => { if (!controller.signal.aborted && body?.enabled === true) dispatch({ type: 'friendAvailable', enabled: true, invitation: Boolean(invitation) }); }).catch(() => {});
    return () => controller.abort();
  }, [dispatch, invitation]);

  useEffect(() => { window.scrollTo(0, 0); }, [session.screen]);

  const successfulSheet = state.phase === 'success';
  const activeRound = ['playing', 'success', 'countdown'].includes(state.phase);

  return (
    <div className={`game-shell${session.screen !== 'title' ? ' with-floating-brand' : ''}${!session.visible || state.phase === 'countdown' ? ' presentation-paused' : ''}`}>
      {session.screen !== 'battle' && session.screen !== 'friend-battle' && <ArcadeBackdrop presetId={background.presetId} paletteIndex={background.paletteIndex} reaction={backgroundReaction} paused={!session.visible || (session.screen === 'round' && state.phase !== 'playing' && state.phase !== 'success')} />}
      {session.screen !== 'title' && <Branding />}
      {session.screen !== 'round' && session.screen !== 'battle' && session.screen !== 'friend-battle' && session.screen !== 'hall-of-fame' && session.screen !== 'entrance' && <ArcadeMenu selectedCardRef={selectedCard} selectedActorRef={selectedActor} screen={session.screen} mode={session.mode} homeOption={session.homeOption} characterId={session.characterId} opponent={session.opponent} friendAvailable={session.friendAvailable} bestOf={session.bestOf} />}
      {session.screen === 'entrance' && <CharacterEntrance origin={entranceOrigin} elapsedMs={session.entranceElapsedMs} characterId={session.characterId} signatureIndex={entranceMove} paused={!session.visible} />}
      {session.screen === 'hall-of-fame' && <Leaderboard client={shared.client} {...(session.hallOfFameOrigin === 'round' ? publishedBoard : undefined)} />}
      {session.screen === 'friend-battle' && <FriendBattle bestOf={session.bestOf} invitation={invitation} audioRef={audioRef} characterId={session.characterId} heldCodes={session.heldCodes} record={friendRecord} onComplete={friendFinished} onExit={leaveBattle} />}
      {session.screen === 'battle' && <ComputerSeries bestOf={session.bestOf} audioRef={audioRef} characterId={session.characterId} heldCodes={session.heldCodes} record={battleRecord} onComplete={battleFinished} onExit={leaveBattle} />}
      {session.screen === 'round' && state.phase !== 'results' && <main className="play-area">
        <div className="arena" data-phase={state.phase} data-prompt-kind={state.prompt.kind} data-difficulty={state.difficulty} data-run-award={state.lastRunAward}>
          <div className="left-column">
            <ScriptedSheet state={state} completed={successfulSheet} />
            <CommandPanel state={state} />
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
      {qualifying && shared.receipt && session.resultsElapsedMs >= RESULTS_REVEAL_MS && <Top100Qualification key={shared.receipt.id} client={shared.client} receipt={shared.receipt} characterId={session.characterId} onComplete={completeQualification} onNamed={showPublishedBoard} />}
      {errorVisible && activeRound && <div key={state.errors + state.timeouts} className="mistake-flash" aria-hidden="true">✕</div>}
    </div>
  );
}
