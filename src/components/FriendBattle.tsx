import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArcadeBackdrop } from './ArcadeBackdrop';
import { ComputerBattle } from './ComputerBattle';
import { ArcadeAvatar } from './ArcadeAvatar';
import { characters, characterIds, type CharacterId } from '../presentation/character';
import { createFriendChannel, createFriendSetup } from '../presentation/friend-battle';
import { createFriendConnection } from '../presentation/friend-connection';
import type { FriendSnapshot } from '../shared/friend-battle';

type Props = Omit<ComponentProps<typeof ComputerBattle>, 'channel' | 'tally' | 'onComplete'> & { invitation: string | null };
export function FriendBattle({ invitation, ...props }: Props) {
  const heldKeys = useRef(new Set(props.heldCodes));
  const launchHeld = useRef(props.heldCodes);
  const [setup] = useState(() => createFriendSetup());
  const generation = useRef(-1);
  const [character, setCharacter] = useState(props.characterId);
  const [snapshot, setSnapshot] = useState<FriendSnapshot | null>(null);
  const [link, setLink] = useState('');
  const [failed, setFailed] = useState('');
  const [copied, setCopied] = useState(false);
  const [readySent, setReadySent] = useState(false);
  const [channel, setChannel] = useState<ReturnType<typeof createFriendChannel> | null>(null);
  const active = useRef<ReturnType<typeof createFriendChannel> | null>(null);
  const transport = useRef<ReturnType<typeof createFriendConnection> | null>(null);
  const [reconnecting, setReconnecting] = useState(false);
  const [connectionEpoch, setConnectionEpoch] = useState(0);
  const callbacks = useRef(props); callbacks.current = props;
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
            if (!response.ok) throw new Error(response.status === 409 ? 'ROOM FULL — BOTH SEATS ARE TAKEN. Enter returns to title.' : response.status === 410 ? 'INVITATION EXPIRED. Enter returns to title.' : '');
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
          lost() { setReconnecting(true); heldKeys.current.clear(); },
          snapshot(next, restored) {
            if (cancelled) return;
            latest.current = next;
            if (restored) {
              setup.reset(next); heldKeys.current.clear(); launchHeld.current = [];
              setConnectionEpoch(epoch => epoch + 1);
            }
            setReconnecting(false);
            const selection = setup.receive(next);
            if (selection.ready !== null) { ready.current = selection.ready; setReadySent(ready.current); }
            setSnapshot(next);
            if (next.battle && next.characters.every(Boolean)) {
              if (!restored && active.current && generation.current === next.tally.battleId) active.current.receive(next);
              else {
                const freshBattle = generation.current !== next.tally.battleId;
                const created = createFriendChannel(next, message => {
                  setup.sent(message.sequence); connection?.send(message);
                });
                generation.current = next.tally.battleId;
                launchHeld.current = restored ? [] : [...heldKeys.current];
                active.current = created; setChannel(created);
                if (freshBattle) callbacks.current.audioRef.current?.startRound();
              }
            }
          },
        });
        transport.current = connection;
      } catch (error) { fail(error instanceof Error && /^(ROOM FULL|INVITATION EXPIRED)/.test(error.message) ? error.message : undefined); }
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
    if (!state || reconnecting || failed || type === 'ready' && ready.current) return;
    ready.current = type === 'ready'; setReadySent(ready.current);
    transport.current?.send(setup.message(state, type, characterId));
  };

  useEffect(() => {
    if (channel && !failed && !reconnecting) return;
    const held = new Set(heldKeys.current);
    const down = (event: KeyboardEvent) => {
      if (event.code === 'Tab' || event.target instanceof HTMLElement && event.target.closest('.friend-invitation')) return;
      if (document.hidden || !document.hasFocus() || event.isComposing || event.repeat || held.has(event.code)) return;
      held.add(event.code); event.preventDefault();
      const state = latest.current;
      const finished = state?.phase === 'finished';
      const unavailable = failure.current || Boolean(state?.departed.some(Boolean) && !state.battle);
      if (event.code === 'Escape' && (!state?.battle || finished || failure.current) || unavailable && event.code === 'Enter') { quit(); return; }
      if (channel || unavailable) return;
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[event.code];
      if (direction !== undefined) {
        const id = characterIds[(characterIds.indexOf(chosen.current) + direction + characterIds.length) % characterIds.length];
        chosen.current = id; setCharacter(id); configure('configure', id);
      }
      if (event.code === 'Enter' && latest.current?.joined && !reconnecting) {
        props.audioRef.current?.unlock();
        configure('ready');
      }
    };
    const up = (event: KeyboardEvent) => { held.delete(event.code); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [channel, failed, reconnecting]);

  useEffect(() => {
    if (failed) props.audioRef.current?.setPlayback({ running: false, ending: true });
  }, [failed]);

  if (reconnecting) return <main className="arcade-menu"><h1>RECONNECTING…</h1><p role="status">Battle keeps running. Ten seconds to get back in.</p>{!snapshot?.battle && <p>ESC · TITLE</p>}</main>;
  if (failed && snapshot?.phase !== 'finished') return <main className="arcade-menu"><h1>BATTLE UNAVAILABLE</h1><p role="status">{failed}</p></main>;
  if (snapshot?.departed.some(Boolean) && !snapshot.battle) return <main className="arcade-menu"><h1>CHALLENGER CLOCKED OUT</h1><p>Your challenger left the spreadsheet. No battle, no score.</p><p>{snapshot.tally.score[snapshot.side]}–{snapshot.tally.score[1 - snapshot.side]}</p><p>ENTER · TITLE</p></main>;
  if (channel) {
    const side = snapshot!.side;
    const tally = snapshot!.tally;
    return <ComputerBattle {...props} key={`${tally.battleId}:${connectionEpoch}`} characterId={chosen.current} channel={channel}
      heldCodes={launchHeld.current}
      tally={{ ...tally, score: [tally.score[side], tally.score[1 - side]] }}
      onComplete={() => {}}
      notice={failed || (snapshot!.departed[1 - side] ? snapshot!.phase === 'finished' ? 'CHALLENGER CLOCKED OUT · COMPLETED RESULT KEPT' : 'FRIEND LEFT · FINISH THE BATTLE' : snapshot!.disconnectedAt[1 - side] !== null ? 'FRIEND RECONNECTING · BATTLE CONTINUES' : '')}
      opponentLeft={snapshot!.departed[1 - side]}
      rematchUnavailable={Boolean(failed) || snapshot!.departed.some(Boolean)}
      waiting={readySent}
      onExit={again => again && !failed && !snapshot!.departed.some(Boolean) ? configure('ready') : quit()} />;
  }
  return <><ArcadeBackdrop presetId="fractal-overdose" paletteIndex={0} reaction={null} paused={false} /><main className="arcade-menu menu-selection">
    <p className="menu-kicker">FRIEND BATTLE</p>
    <h1 className="selection-title">CHOOSE YOUR <span>PLAYER</span></h1>
    {link && !snapshot?.joined && <div className="friend-invitation"><label>Share with your friend<input aria-label="Friend invitation link" value={link} readOnly onFocus={event => event.target.select()} /></label><button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true)).catch(() => setCopied(false))}>{copied ? 'Copied!' : 'Copy link'}</button></div>}
    <div className="character-options" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }} role="listbox" aria-label="Character">
      {characterIds.map((id: CharacterId) => <div key={id} role="option" aria-selected={id === character} className={`character-option${id === character ? ' selected' : ''}`}><ArcadeAvatar characterId={id} award={0} streak={0} paused={id !== character} /><h2>{characters[id].name}</h2></div>)}
    </div>
    <p role="status">{!snapshot ? 'Connecting…' : !snapshot.joined ? 'Waiting for your friend. Link expires in 30 minutes.' : snapshot.disconnectedAt[1 - snapshot.side] !== null ? 'Friend reconnecting…' : readySent ? 'READY! Waiting for your friend…' : 'Arrows to choose. Enter when ready.'}</p>
    <p>ESC · TITLE</p>
  </main></>;
}
