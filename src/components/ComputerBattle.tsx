import { seriesLabel, type BattleSeries } from '../game/battle-series';
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { battlePosition, battleReducer, battleRules, createBattle, type BattleEvent, type BattleInput, type BattleResult, type BattleSide } from '../game/battle';
import { characters, characterIds, type CharacterId } from '../presentation/character';
import { createCharacterReactions, type CharacterReaction } from '../presentation/character-reactions';
import type { createArcadeAudio } from '../presentation/audio';
import { advanceBackground, backgroundRenderLimits, type BackgroundReaction, type BackgroundSelection } from '../presentation/backgrounds';
import { ArcadeAvatar } from './ArcadeAvatar';
import { ArcadeBackdrop } from './ArcadeBackdrop';
import { CommandPanel } from './CommandPanel';
import { ScriptedSheet } from './ScriptedSheet';
import { BattleSpecial, type BattleEffect } from './BattleSpecial';
import { attackContactMs, createBattleCelebrations, extensions, knockoutFrame } from '../presentation/battle-effects';
import { createCosmeticRandom } from '../presentation/cosmetic-random';
import type { FriendBattleChannel } from '../shared/friend-battle';
import './battle.css';

interface Props {
  channel?: FriendBattleChannel;
  series?: BattleSeries;
  waiting?: boolean;
  notice?: string;
  forfeit?: boolean;
  onQuit?(): void;
  opponentId?: CharacterId;
  onConfigure?(): void;
  audioRef: RefObject<ReturnType<typeof createArcadeAudio> | null>;
  characterId: CharacterId;
  heldCodes: string[];
  preferences: { musicEnabled: boolean; soundsEnabled: boolean };
  record: { wins: number; losses: number };
  onComplete(result: BattleResult): void;
  onExit(selection: boolean, heldCodes?: string[]): void;
}
const idle: CharacterReaction = { action: 'idle', id: 0 };

export function ComputerBattle({ channel, series, waiting, notice, forfeit, onQuit, opponentId, onConfigure, audioRef: audio, characterId, heldCodes, preferences, record, onComplete, onExit }: Props) {
  const [battle, setBattle] = useState(() => {
    const initial = channel?.initial ?? createBattle();
    initial.players[0] = { ...initial.players[0], heldCodes: [...heldCodes], blockedCodes: [...heldCodes] };
    return initial;
  });
  const current = useRef(battle);
  const [rivalId] = useState(() => channel?.rivalId ?? opponentId ?? characterIds[Math.floor(Math.random() * characterIds.length)]);
  const [reactions, setReactions] = useState<[CharacterReaction, CharacterReaction]>([idle, idle]);
  const [performers] = useState(() => [createCharacterReactions(), createCharacterReactions()]);
  const lastTime = useRef(performance.now());
  const resultElapsedMs = useRef(0);
  const presenting = useRef(!document.hidden && document.hasFocus());
  const [visible, setVisible] = useState(!document.hidden && document.hasFocus());
  const [miss, setMiss] = useState<{ id: number; start: number } | null>(null);
  const [resultReady, setResultReady] = useState(false);
  const [background, setBackground] = useState<BackgroundSelection>({ presetId: 'fractal-overdose', paletteIndex: 0 });
  const rotation = useRef(0);
  const [effects, setEffects] = useState<BattleEffect[]>([]);
  const activeEffects = useRef<BattleEffect[]>([]);
  const visualClock = useRef(0);
  const [visualTime, setVisualTime] = useState(0);
  const finishDelay = useRef(0);
  const [chooseCelebration] = useState(() => createBattleCelebrations(createCosmeticRandom()));
  const [backgroundReaction, setBackgroundReaction] = useState<BackgroundReaction | null>(null);
  const menuHeld = useRef(new Set(heldCodes));
  const signatureReactionId = useRef(1000000);
  const callbacks = useRef({ onComplete, onExit, onConfigure, onQuit });
  callbacks.current = { onComplete, onExit, onConfigure, onQuit };

  const applyState = useCallback((next: typeof battle) => {
    const previous = current.current;
    if (next === previous) return;
    if (previous.phase !== 'finished' && next.phase === 'finished') {
      resultElapsedMs.current = 0;
      callbacks.current.onComplete(next.outcome === 'draw' ? 'draw' : next.winner === 0 ? 'win' : 'loss');
    }
    if (presenting.current && !document.hidden && document.hasFocus()) {
      if (next.players[0].errors > previous.players[0].errors) setMiss({ id: next.players[0].errors, start: visualClock.current });
      if (next.attackSequence !== previous.attackSequence) {
        setBackgroundReaction({ id: next.attackSequence, kind: next.attacks.at(-1)?.special ? 'streak' : 'complete' });
        audio.current?.play(next.attacks.at(-1)?.special ? 'streak' : 'complete');
      } else if (next.players[0].errors > previous.players[0].errors || next.players[0].timeouts > previous.players[0].timeouts) audio.current?.play('miss');
      else if (next.players[0].acceptedKeys.length > previous.players[0].acceptedKeys.length) audio.current?.play('accepted');
      const observed = performers.map((performer, side) => performer.observe(previous.players[side], next.players[side], side === 0 ? characterId : rivalId));
      const fresh = next.attacks.filter(attack => attack.id > previous.attackSequence);
      if (fresh.length) {
        const additions = fresh.map(attack => {
          const id = attack.side === 0 ? characterId : rivalId;
          const celebration = attack.special ? chooseCelebration(attack.side, id) : undefined;
          const reaction = observed[attack.side];
          if (celebration) {
            observed[attack.side] = { ...reaction, ...celebration, id: ++signatureReactionId.current, action: 'milestone' };
          }
          return { ...attack, start: visualClock.current, characterId: id, ...celebration };
        });
        activeEffects.current = [...activeEffects.current, ...additions].slice(-12);
        setEffects(activeEffects.current);
      }
      setReactions(existing => existing.map((reaction, side) => observed[side] ?? reaction) as typeof existing);
    }
    if (previous.phase !== 'finished' && next.phase === 'finished') {
      finishDelay.current = Math.max(0, ...activeEffects.current.map(effect => effect.start + attackContactMs(effect.signatureIndex === undefined ? undefined
        : extensions[effect.characterId][effect.signatureIndex].launch) - visualClock.current)) + 120;
    }
    rotation.current += next.elapsedMs - previous.elapsedMs;
    const rotations = Math.floor(rotation.current / backgroundRenderLimits.rotationMs);
    if (rotations) {
      rotation.current %= backgroundRenderLimits.rotationMs;
      setBackground(value => advanceBackground(value, rotations));
    }
    current.current = next;
    setBattle(next);
  }, [characterId, rivalId, performers, chooseCelebration]);

  const dispatch = useCallback((event: BattleEvent) => {
    applyState(channel ? channel.reduce(current.current, event) : battleReducer(current.current, event));
  }, [channel, applyState]);
  useEffect(() => channel?.subscribe(applyState), [channel, applyState]);

  const sync = useCallback((input?: BattleInput) => {
    const now = performance.now();
    const elapsedMs = now - lastTime.current;
    lastTime.current = now;
    const finished = current.current.phase === 'finished';
    if (presenting.current && !document.hidden && document.hasFocus()) {
      visualClock.current += elapsedMs;
      setVisualTime(visualClock.current);
    }
    dispatch(input ? { type: 'inputs', elapsedMs, inputs: [{ side: 0, event: input }] } : { type: 'tick', elapsedMs });
    if (finished && presenting.current && !document.hidden && document.hasFocus()) {
      resultElapsedMs.current += elapsedMs;
      if (knockoutFrame(resultElapsedMs.current, finishDelay.current).ready) setResultReady(true);
    }
  }, [dispatch]);

  useEffect(() => {
    let frame = 0;
    let painted = performance.now();
    const animate = (now: number) => {
      if (now - painted >= 30) { sync(); painted = now; }
      frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [sync]);

  useEffect(() => {
    const keyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLElement && event.target.closest('.header-controls')) return;
      event.preventDefault();
      if (document.hidden || !document.hasFocus() || event.isComposing || event.repeat || menuHeld.current.has(event.code)) return;
      menuHeld.current.add(event.code);
      if (event.code === 'Escape' && callbacks.current.onQuit) { callbacks.current.onQuit(); return; }
      sync({ type: 'keyDown', code: event.code, key: event.key, repeat: event.repeat });
      if (current.current.phase === 'finished') {
        if (!knockoutFrame(resultElapsedMs.current, finishDelay.current).ready) return;
        if (event.code === 'KeyC') callbacks.current.onConfigure?.();
        if (event.code === 'Enter' || event.code === 'Escape') callbacks.current.onExit(event.code === 'Enter', [...menuHeld.current]);
        return;
      }
    };
    const keyUp = (event: KeyboardEvent) => {
      menuHeld.current.delete(event.code);
      sync({ type: 'keyUp', code: event.code });
    };
    const resetPresentation = () => {
      setReactions([performers[0].reset(), performers[1].reset()]);
      setBackgroundReaction(null);
      activeEffects.current = [];
      setEffects([]);
      setMiss(null);
    };
    const blur = () => {
      sync(); presenting.current = false; menuHeld.current.clear(); dispatch({ type: 'blur' });
      resetPresentation(); setVisible(false);
    };
    const focus = () => {
      sync(); resetPresentation();
      presenting.current = !document.hidden && document.hasFocus();
      setVisible(presenting.current);
    };
    const visibility = () => document.hidden ? blur() : focus();
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    window.addEventListener('focus', focus);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      window.removeEventListener('keydown', keyDown); window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur); window.removeEventListener('focus', focus);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [dispatch, sync]);

  useEffect(() => {
    audio.current?.setPlayback({ ...preferences, running: visible && battle.phase !== 'finished', ending: battle.phase === 'finished' });
  }, [preferences, visible, battle.phase]);

  const local = battle.players[0];
  const success = local.phase === 'success';
  const position = battlePosition(local);
  const rivalPosition = battlePosition(battle.players[1]);
  const first = Math.max(0, position - 3);
  const ids: [CharacterId, CharacterId] = [characterId, rivalId];
  const knockout = knockoutFrame(resultElapsedMs.current, finishDelay.current);
  const finishing = battle.phase === 'finished';
  const draw = battle.outcome === 'draw';
  const finishPose = (side: number) => {
    if (draw) return {
      transform: `translateX(${(side === 0 ? 1 : -1) * 71.42857 * knockout.charge * (1 - knockout.exit)}%) translateY(${-Math.sin(knockout.charge * Math.PI) * 45 - Math.sin(knockout.exit * Math.PI) * 65}px) rotate(${(side === 0 ? -1 : 1) * Math.sin(knockout.exit * Math.PI) * 25}deg)`,
      zIndex: 5,
    };
    return {
      transform: side === battle.winner
        ? `translateX(${(side === 0 ? 1 : -1) * knockout.charge * 142.857}%) translateY(${-Math.sin(knockout.charge * Math.PI) * 45}px)`
        : `translateX(${(side === 0 ? -1 : 1) * knockout.exit * 250}%) translateY(${-Math.sin(knockout.exit * Math.PI) * 100}px) rotate(${(side === 0 ? -1 : 1) * knockout.exit * 1080}deg)`,
      opacity: side !== battle.winner && knockout.exit === 1 ? 0 : 1,
      zIndex: side === battle.winner ? 5 : 4,
    };
  };
  const progress = (side: BattleSide) => battle.players[side].lastStreakAward ? 5 : battle.players[side].streak % 5;

  return <>
    <ArcadeBackdrop presetId={background.presetId} paletteIndex={background.paletteIndex} reaction={backgroundReaction} paused={!visible || battle.phase !== 'playing'} />
    <main className="battle-play-area" data-battle-phase={battle.phase}>
      {notice && <p className="battle-connection" role="status">{notice}</p>}
      <section className="battle-stage" aria-label={channel ? 'Friend battle arena' : 'Computer battle arena'}>
        <div className="battle-health-row">
          {ids.map((id, index) => <div className={`battle-health side-${index}`} key={index}>
            <div className="battle-health-label"><strong>{index === 0 ? 'YOU' : channel ? 'FRIEND' : 'COMPUTER'} · {characters[id].name}</strong><span>{battle.health[index]}</span></div>
            <div className="battle-health-meter" role="progressbar" aria-label={`${index === 0 ? 'Your' : channel ? 'Friend' : 'Computer'} health`} aria-valuemin={0} aria-valuemax={battleRules.health} aria-valuenow={battle.health[index]}><i style={{ transform: `scaleX(${battle.health[index] / battleRules.health})` }} /></div>
            <div className="battle-clean" role="progressbar" aria-label={`${index === 0 ? 'Your' : channel ? 'Friend' : 'Computer'} clean challenges toward special`} aria-valuemin={0} aria-valuemax={5} aria-valuenow={progress(index as BattleSide)}>
              <span>{progress(index as BattleSide)} / 5</span><div>{[0, 1, 2, 3, 4].map(segment => <i className={segment < progress(index as BattleSide) ? 'filled' : ''} key={segment} />)}</div>
            </div>
          </div>)}
          <span className="battle-versus" aria-label="Series score">{series ? <>{series.score[0]}–{series.score[1]}<small>{seriesLabel(series.bestOf)}</small></> : 'VS'}</span>
        </div>
        <div className="battle-arena-floor" aria-hidden="true" />
        <div className="battle-fighters">
          {ids.map((id, index) => <div className={`battle-fighter${index === 1 && id === characterId ? ' battle-alternate' : ''}`} key={index} style={finishing ? finishPose(index) : undefined}>
            <ArcadeAvatar characterId={id} reaction={reactions[index]} award={0} streak={battle.players[index].streak} paused={!visible || battle.phase === 'countdown'} />
          </div>)}
        </div>
        {visible && effects.map(effect => <BattleSpecial key={effect.id} effect={effect} age={visualTime - effect.start} />)}
        {visible && finishing && knockout.impact && !resultReady && <div className={`battle-ko-impact ${draw ? 'draw' : `on-${battle.winner === 0 ? 1 : 0}`}`} aria-hidden="true">✹</div>}
      </section>
      <div className="battle-lower">
        <div className="battle-workbench">
          <ScriptedSheet state={local} completed={success} showPoints={false} />
          <CommandPanel state={local} className="battle-command" miss={visible && miss && visualTime - miss.start < 600 ? miss.id : undefined} />
        </div>
        <section className="battle-tracker" aria-label="Shared challenge progress">
          <h2>PATTERNS</h2>
          <p className="battle-tracker-key">✓ MATCHED　▶ PLAYING　· NEXT　× TIMED OUT</p>
          <div className="battle-tracker-head"><span>PATTERN</span><b>YOU</b><b>{channel ? 'FRIEND' : 'CPU'}</b></div>
          <div className="battle-checklist">
            {Array.from({ length: 6 }, (_, offset) => {
              const index = first + offset;
              return <div className={`battle-check-row${index === position ? ' local-current' : ''}`} key={index}>
                <span><small>{index + 1}</small>{battle.promptAt(index).title}</span>
                {battle.players.map((round, side) => {
                  const currentPosition = battlePosition(round);
                  const gap = side === 1 && ((offset === 0 && rivalPosition < first) || (offset === 5 && rivalPosition >= first + 6));
                  const matched = index < currentPosition || (index === currentPosition && round.phase === 'success');
                  const summaryIndex = index - (round.completions + round.timeouts - round.promptSummaries.length);
                  const missed = round.promptSummaries[summaryIndex]?.status === 'timeout';
                  return <b key={side} className={`side-${side} ${gap ? 'gap' : matched ? 'matched' : index === currentPosition ? 'playing' : 'next'}`}>
                    {gap ? `${rivalPosition > position ? '+' : ''}${rivalPosition - position}` : matched ? missed ? '×' : '✓' : index === currentPosition ? '▶' : '·'}
                  </b>;
                })}
              </div>;
            })}
          </div>
        </section>
      </div>
    </main>
    {(battle.phase === 'countdown' || battle.phase === 'playing' && battle.elapsedMs < 350) && <div className="arcade-countdown" role="status"><span>{battle.phase === 'countdown' ? Math.max(1, Math.ceil(battle.countdownMs / 1000)) : 'FIGHT!'}</span></div>}
    {battle.phase === 'finished' && knockout.impact && !resultReady && visible && <div className="battle-knockout" role="status">{draw ? 'DRAW!' : 'K.O.'}</div>}
    {battle.phase === 'finished' && resultReady && <section className="battle-result" role="dialog" aria-modal="true" aria-label="Battle result">
      <p>{forfeit ? 'SERIES WON BY FORFEIT' : series?.winner !== null && series?.winner !== undefined ? 'SERIES COMPLETE' : draw ? 'DOUBLE KNOCKOUT' : 'KNOCKOUT'}</p><h1>{draw ? 'DRAW!' : battle.winner === 0 ? 'VICTORY!' : 'DEFEAT!'}</h1>
      {forfeit && <p>Friend quit. You win. Their excuses are still calculating.</p>}
      {series && <p className="battle-series-score">{series.score[0]}–{series.score[1]} · {seriesLabel(series.bestOf)}</p>}
      <div className={`battle-result-cast${draw ? ' draw' : ''}`}>
        {(draw ? ids : [ids[battle.winner ?? 0]]).map((id, index) => <ArcadeAvatar key={index} characterId={id} award={0} streak={0} paused={!visible} />)}
      </div>
      <div className="battle-result-stats"><span>{local.completions} COMPLETED</span><span>{local.errors} MISSES</span><span>{local.timeouts} TIMED OUT</span><span>LONGEST STREAK {local.bestStreak}</span></div>
      <p className="battle-session-record">VS {channel ? 'FRIEND' : 'COMPUTER'} · {record.wins} WINS / {record.losses} LOSSES</p>
      <p className="battle-replay">{forfeit ? 'ENTER · TITLE' : waiting ? 'READY · WAITING FOR FRIEND…' : series?.winner !== null && series?.winner !== undefined ? 'ENTER · FIGHT AGAIN　　 ESC · TITLE' : draw ? 'ENTER · REPLAY ROUND　　 ESC · TITLE' : 'ENTER · NEXT BATTLE　　 ESC · TITLE'}</p>
      {onConfigure && <p className="battle-configure">C · CHANGE PLAYER{series?.winner !== null && series?.winner !== undefined ? ' / FORMAT' : ''}</p>}
    </section>}
  </>;
}
