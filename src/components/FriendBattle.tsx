import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArcadeBackdrop } from './ArcadeBackdrop';
import { BattleArena } from './BattleArena';
import { CHARACTER_ENTRANCE_MS } from '../game/round-config';
import { CharacterEntrance, type CharacterOrigin } from './CharacterEntrance';
import { ArcadeAvatar } from './ArcadeAvatar';
import { characters, characterIds, type CharacterId } from '../presentation/character';
import { createFriendChannel, createFriendSetup, invitationKeyAction } from '../presentation/friend-battle';
import { createFriendConnection } from '../presentation/friend-connection';
import type { FriendSnapshot } from '../shared/friend-battle';

type Props = Omit<ComponentProps<typeof BattleArena>, 'channel' | 'tally'> & { invitation: string | null };
export function FriendBattle(props: Props) {
  const [attempt, setAttempt] = useState(0);
  return <FriendRoomSession {...props} key={attempt} onRenew={() => setAttempt(value => value + 1)} />;
}

function FriendRoomSession({ invitation, onRenew, ...props }: Props & { onRenew(): void }) {
  const heldKeys = useRef(new Set(props.heldCodes));
  const launchHeld = useRef(props.heldCodes);
  const [setup] = useState(() => createFriendSetup());
  const generation = useRef(-1);
  const lastSelectionAt = useRef(-Infinity);
  const [character, setCharacter] = useState<CharacterId>(invitation ? 'rhea-decksheet' : 'max-cells');
  const [snapshot, setSnapshot] = useState<FriendSnapshot | null>(null);
  const [link, setLink] = useState('');
  const [failed, setFailed] = useState('');
  const linkInput = useRef<HTMLInputElement>(null);
  const copyAttempt = useRef(0);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const [expired, setExpired] = useState(false);
  const [invitationDeadline, setInvitationDeadline] = useState<number | null>(null);
  const [joinedAt, setJoinedAt] = useState<number | null>(null);
  const joinedUntil = useRef(0);
  const origin = useRef<CharacterOrigin | null>(null);
  const selectionGrid = useRef<HTMLDivElement>(null);
  const serverClock = useRef({ at: 0, local: 0 });
  const musicBattle = useRef(-1);
  const [now, setNow] = useState(() => performance.now());

  useEffect(() => () => { copyAttempt.current++; }, []);
  useEffect(() => {
    if (copyStatus !== 'copied') return;
    const timer = setTimeout(() => setCopyStatus('idle'), 2000);
    return () => clearTimeout(timer);
  }, [copyStatus]);
  const copyInvitation = async () => {
    const attempt = ++copyAttempt.current;
    try {
      await navigator.clipboard.writeText(link);
      if (copyAttempt.current === attempt) setCopyStatus('copied');
    } catch {
      if (copyAttempt.current !== attempt || !linkInput.current) return;
      linkInput.current.focus(); linkInput.current.select();
      setCopyStatus('manual');
    }
  };
  const [readySent, setReadySent] = useState(false);
  const [channel, setChannel] = useState<ReturnType<typeof createFriendChannel> | null>(null);
  useEffect(() => {
    if (expired || channel && now >= serverClock.current.local + ((snapshot?.startAt ?? 0) - serverClock.current.at) - 3000) return;
    const timer = setInterval(() => setNow(performance.now()), 33);
    return () => clearInterval(timer);
  }, [expired, channel, snapshot?.startAt, now >= serverClock.current.local + ((snapshot?.startAt ?? 0) - serverClock.current.at) - 3000]);
  const active = useRef<ReturnType<typeof createFriendChannel> | null>(null);
  const transport = useRef<ReturnType<typeof createFriendConnection> | null>(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [connectionEpoch, setConnectionEpoch] = useState(0);
  const chosen = useRef(character);
  chosen.current = character;
  const ready = useRef(false);
  const latest = useRef(snapshot); latest.current = snapshot;
  const failure = useRef(false);
  const admission = useRef<Promise<{ id?: string; capability: string }> | null>(null);

  useEffect(() => {
    const down = (event: KeyboardEvent) => { heldKeys.current.add(event.code); };
    const up = (event: KeyboardEvent) => { heldKeys.current.delete(event.code); };
    const blur = () => heldKeys.current.clear();
    window.addEventListener('keydown', down, true); window.addEventListener('keyup', up, true); window.addEventListener('blur', blur);
    return () => { window.removeEventListener('keydown', down, true); window.removeEventListener('keyup', up, true); window.removeEventListener('blur', blur); };
  }, []);

  useEffect(() => {
    let cancelled = false;
    let connection: ReturnType<typeof createFriendConnection> | null = null;
    const fail = (reason?: string) => {
      if (cancelled) return;
      failure.current = true; setReconnecting(false);
      setFailed(reason ?? (latest.current?.phase === 'finished' ? 'CONNECTION LOST — COMPLETED RESULT KEPT. Enter returns to title.' : 'CONNECTION LOST — NO RESULT RECORDED. Enter returns to title.'));
    };
    const open = async () => {
      try {
        admission.current ??= fetch(invitation ? `/api/battle/rooms/${invitation}/join` : `/api/battle/rooms`, { method: 'POST', signal: AbortSignal.timeout(10_000) })
          .then(async response => {
            if (!response.ok) throw new Error(response.status === 409 ? 'ROOM FULL — BOTH SEATS ARE TAKEN. Enter returns to title.' : response.status === 410 ? 'INVITATION EXPIRED. Enter returns to title.' : response.status === 429 ? 'BATTLE CAPACITY — TRY LATER. Enter returns to title.' : 'BATTLE UNAVAILABLE. Enter returns to title.');
            return await response.json() as { id?: string; capability: string };
          });
        const body = await admission.current;
        if (cancelled) return;
        const id = invitation ?? body.id!;
        const share = new URL(location.href); share.hash = `battle=${id}`;
        if (!invitation) setLink(share.href);
        const url = new URL(`/api/battle/rooms/${id}/socket`, location.origin);
        url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
        connection = createFriendConnection(() => new WebSocket(url, ['excel-reloaded', `seat.${body.capability}`]), {
          failed: fail,
          expired() {
            if (cancelled) return;
            setReconnecting(false);
            if (invitation) fail('INVITATION EXPIRED. Enter returns to title.');
            else setExpired(true);
          },
          lost() { setReconnecting(true); heldKeys.current.clear(); },
          snapshot(next, restored) {
            if (cancelled) return;
            latest.current = next;
            const receivedAt = performance.now();
            serverClock.current = { at: next.serverAt, local: receivedAt };
            setNow(receivedAt);
            if (!next.joined) setInvitationDeadline(performance.now() + Math.max(0, next.invitationExpiresAt - next.serverAt));
            else if (joinedUntil.current === 0) {
              const joined = performance.now(); joinedUntil.current = joined + 1200;
              setJoinedAt(joined);
            }
            if (restored) {
              setup.reset(next); heldKeys.current.clear(); launchHeld.current = [];
              setConnectionEpoch(epoch => epoch + 1);
            }
            setReconnecting(false);
            const selection = setup.receive(next);
            if (selection.ready !== null) { ready.current = selection.ready; setReadySent(ready.current); }
            if (selection.characterId) { chosen.current = selection.characterId; setCharacter(chosen.current); }
            setSnapshot(next);
            if (next.battle && next.characters.every(Boolean) && (next.battle.countdownMs <= 3000 || active.current)) {
              if (!restored && active.current && generation.current === next.tally.battleId) active.current.receive(next);
              else {
                const created = createFriendChannel(next, message => {
                  setup.sent(message.sequence); connection?.send(message);
                });
                generation.current = next.tally.battleId;
                launchHeld.current = restored ? [] : [...heldKeys.current];
                active.current = created; setChannel(created);
              }
            }
          },
        });
        transport.current = connection;
      } catch (error) { fail(error instanceof Error && /^(ROOM FULL|INVITATION EXPIRED|BATTLE CAPACITY|BATTLE UNAVAILABLE)/.test(error.message) ? error.message : undefined); }
    };
    void open();
    return () => { cancelled = true; connection?.close(); transport.current = null; };
  }, [invitation]);

  const quit = () => {
    if (latest.current) transport.current?.send(setup.quit(latest.current));
    transport.current?.close(); props.onExit(false);
  };

  const configure = (type: 'configure' | 'ready', characterId = chosen.current) => {
    const state = latest.current;
    if (!state || reconnecting || failed || ready.current) return;
    ready.current = type === 'ready'; setReadySent(ready.current);
    transport.current?.send(setup.message(state, type, characterId));
  };

  useEffect(() => {
    if (channel && !failed && !reconnecting) return;
    const held = new Set(heldKeys.current);
    const down = (event: KeyboardEvent) => {
      const waiting = !invitation && !latest.current?.joined && !failure.current;
      if (waiting && invitationKeyAction(event, expired ? 'expired' : 'waiting') === 'native') return;
      if (event.code === 'Tab' && !waiting) return;
      if (document.hidden || !document.hasFocus() || event.isComposing || event.repeat || held.has(event.code)) return;
      held.add(event.code); event.preventDefault();
      if (waiting) {
        const action = invitationKeyAction(event, expired ? 'expired' : 'waiting');
        if (action === 'copy' && link && !reconnecting && (invitationDeadline === null || performance.now() < invitationDeadline)) void copyInvitation();
        if (action === 'renew') onRenew();
        if (action === 'exit') quit();
        return;
      }
      const state = latest.current;
      const finished = state?.phase === 'finished';
      const unavailable = failure.current || Boolean(state?.departed.some(Boolean) && !state.battle);
      if (event.code === 'Escape' && (finished || failure.current) || unavailable && event.code === 'Enter') { quit(); return; }
      if (channel || unavailable || ready.current || performance.now() < joinedUntil.current) return;
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[event.code];
      if (direction !== undefined) {
        if (performance.now() - lastSelectionAt.current < 125) return;
        lastSelectionAt.current = performance.now();
        const id = characterIds[(characterIds.indexOf(chosen.current) + direction + characterIds.length) % characterIds.length];
        chosen.current = id; setCharacter(id); configure('configure', id);
      }
      if (event.code === 'Enter' && latest.current?.joined && !reconnecting) {
        const card = selectionGrid.current?.querySelector<HTMLElement>('.selected');
        const actor = card?.querySelector<HTMLElement>('.avatar-actor');
        if (actor) origin.current = { actor: actor.getBoundingClientRect(), card: card?.getBoundingClientRect() ?? null };
        props.audioRef.current?.unlock();
        configure('ready');
      }
    };
    const up = (event: KeyboardEvent) => { held.delete(event.code); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [channel, failed, reconnecting, expired, link, invitationDeadline]);

  useEffect(() => {
    if (failed) props.audioRef.current?.setPlayback({ running: false, ending: true });
  }, [failed]);

  const serverNow = serverClock.current.at + Math.max(0, now - serverClock.current.local);
  const entrancePending = snapshot?.startAt !== null && snapshot?.startAt !== undefined && serverNow < snapshot.startAt - 3000;
  useEffect(() => {
    if (!snapshot?.battle || entrancePending || active.current || reconnecting || failed) return;
    const battle = snapshot.battle;
    const remaining = Math.max(0, (snapshot.startAt ?? serverNow) - serverNow);
    const created = createFriendChannel({ ...snapshot, battle: battle.phase === 'countdown' ? { ...battle, countdownMs: remaining } : battle }, message => {
      setup.sent(message.sequence); transport.current?.send(message);
    });
    generation.current = snapshot.tally.battleId;
    launchHeld.current = [...heldKeys.current];
    active.current = created; setChannel(created);
  }, [snapshot, entrancePending, reconnecting, failed]);
  useEffect(() => {
    if (!channel || entrancePending || !snapshot || musicBattle.current === snapshot.tally.battleId) return;
    musicBattle.current = snapshot.tally.battleId;
    props.audioRef.current?.startRound();
  }, [channel, entrancePending, snapshot?.tally.battleId]);

  if (reconnecting) return <main className="arcade-menu"><h1>RECONNECTING…</h1><p role="status">Battle keeps running. Ten seconds to get back in.</p></main>;
  if (failed && snapshot?.phase !== 'finished') return <main className="arcade-menu"><h1>BATTLE UNAVAILABLE</h1><p role="status">{failed}</p></main>;
  if (snapshot?.departed.some(Boolean) && !snapshot.battle) return <main className="arcade-menu"><h1>CHALLENGER CLOCKED OUT</h1><p>Your challenger left the spreadsheet. No battle, no score.</p><p>{snapshot.tally.score[snapshot.side]}–{snapshot.tally.score[1 - snapshot.side]}</p><p>ENTER · TITLE</p></main>;
  if (channel && !entrancePending) {
    const side = snapshot!.side;
    const tally = snapshot!.tally;
    return <BattleArena {...props} key={`${tally.battleId}:${connectionEpoch}`} characterId={chosen.current} channel={channel}
      heldCodes={launchHeld.current}
      tally={{ ...tally, score: [tally.score[side], tally.score[1 - side]] }}
      notice={failed || (snapshot!.departed[1 - side] ? snapshot!.phase === 'finished' ? 'CHALLENGER CLOCKED OUT · COMPLETED RESULT KEPT' : 'FRIEND LEFT · FINISH THE BATTLE' : snapshot!.disconnectedAt[1 - side] !== null ? 'FRIEND RECONNECTING · BATTLE CONTINUES' : '')}
      opponentLeft={snapshot!.departed[1 - side]}
      rematchUnavailable={Boolean(failed) || snapshot!.departed.some(Boolean)}
      waiting={readySent}
      onExit={again => again && !failed && !snapshot!.departed.some(Boolean) ? configure('ready') : quit()} />;
  }
  const waiting = !invitation && !snapshot?.joined;
  const seconds = invitationDeadline === null ? 180 : Math.max(0, Math.ceil((invitationDeadline - now) / 1000));
  const joinedAnnouncement = joinedAt !== null && now < joinedAt + 1200;
  return <><ArcadeBackdrop presetId="fractal-overdose" paletteIndex={0} reaction={null} paused={false} />
    {waiting ? <main className="arcade-menu friend-waiting">
      <p className="menu-kicker">BATTLE MODE · 2 PLAYERS</p>
      <h1 className="selection-title">{expired ? <>CHALLENGER <span>NO-SHOW</span></> : <>AWAITING <span>CHALLENGER</span></>}</h1>
      {expired ? <><p>Their spreadsheet needed another minute. Yours didn’t.</p><p className="menu-keyboard-hint"><kbd>Enter</kbd> NEW INVITATION　 <kbd>Esc</kbd> BACK TO TITLE</p></> : <>
        <p>Share this link with your opponent</p>
        <div className="friend-invitation"><input ref={linkInput} aria-label="Friend invitation link" value={link} readOnly tabIndex={-1} onFocus={event => event.target.select()} /></div>
        <strong className="friend-invitation-clock" aria-label="Invitation time remaining">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}</strong>
        <p className="menu-keyboard-hint"><kbd>C</kbd> COPY LINK</p>
        <p className="friend-copy-status" role="status">{seconds === 0 ? 'Closing invitation…' : copyStatus === 'manual' ? 'PRESS CTRL+C TO COPY' : copyStatus === 'copied' ? 'COPIED!' : link ? '' : 'Creating invitation…'}</p>
      </>}
    </main> : joinedAnnouncement ? <main className="arcade-menu"><p className="menu-kicker">CHALLENGER CONNECTED</p><h1 className="selection-title">PLAYER 2 <span>HAS JOINED</span></h1></main> : !snapshot ? <main className="arcade-menu"><h1>JOINING BATTLE…</h1></main> : <main className="arcade-menu menu-selection friend-selection">
      <p className="menu-kicker">FRIEND BATTLE</p>
      <h1 className="selection-title">CHOOSE YOUR <span>FIGHTER</span></h1>
      <div ref={selectionGrid} className={`character-options${readySent ? ' friend-selection-locked' : ''}`} style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }} role="listbox" aria-label="Character">
        {characterIds.map((id: CharacterId) => <div key={id} role="option" aria-selected={id === character} className={`character-option${id === character ? ' selected' : ''}${id === snapshot.characters[1 - snapshot.side] ? ' rival-selected' : ''}`}><ArcadeAvatar characterId={id} award={0} streak={0} paused={id !== character} /><h2>{characters[id].name}</h2></div>)}
      </div>
      <div className="friend-ready-status" role="status">{readySent ? <><strong>READY!</strong><p>{snapshot.ready[1 - snapshot.side] ? 'FIGHT INCOMING…' : 'CHALLENGER SELECTING…'}</p></> : 'CHOOSE YOUR FIGHTER · ENTER TO LOCK IN'}</div>
    </main>}
    {snapshot && [snapshot.side, 1 - snapshot.side].map((seat, index) => {
      const locked = snapshot.lockedAt[seat];
      const id = snapshot.characters[seat];
      if (locked === null || !id || !snapshot.ready[seat]) return null;
      return <div key={seat} className={index === 1 && id === character ? 'battle-alternate' : undefined}>
        <CharacterEntrance origin={index === 0 ? origin.current : null} elapsedMs={Math.min(CHARACTER_ENTRANCE_MS, Math.max(0, serverNow - locked))} characterId={id} signatureIndex={0} paused={false} position={index === 0 ? 'left' : 'right'} />
      </div>;
    })}
  </>;
}
