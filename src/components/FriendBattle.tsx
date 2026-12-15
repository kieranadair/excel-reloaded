import { seriesFormats, seriesLabel, type SeriesFormat } from '../game/battle-series';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { ArcadeBackdrop } from './ArcadeBackdrop';
import { ComputerBattle } from './ComputerBattle';
import { ArcadeAvatar } from './ArcadeAvatar';
import { characters, characterIds, type CharacterId } from '../presentation/character';
import { createFriendChannel } from '../presentation/friend-battle';
import { BATTLE_SCHEDULE_VERSION } from '../game/battle-schedule';
import type { FriendSnapshot } from '../shared/friend-battle';

type Props = Omit<ComponentProps<typeof ComputerBattle>, 'channel'> & { invitation: string | null; bestOf: SeriesFormat };
export function FriendBattle({ invitation, bestOf, ...props }: Props) {
  const heldKeys = useRef(new Set(props.heldCodes));
  const launchHeld = useRef(props.heldCodes);
  const [editing, setEditing] = useState(false);
  const [format, setFormat] = useState(bestOf);
  const sequence = useRef(0);
  const pendingReady = useRef(0);
  const generation = useRef(-1);
  const [character, setCharacter] = useState(props.characterId);
  const [snapshot, setSnapshot] = useState<FriendSnapshot | null>(null);
  const [link, setLink] = useState('');
  const [failed, setFailed] = useState('');
  const [copied, setCopied] = useState(false);
  const [readySent, setReadySent] = useState(false);
  const [channel, setChannel] = useState<ReturnType<typeof createFriendChannel> | null>(null);
  const active = useRef<ReturnType<typeof createFriendChannel> | null>(null);
  const socket = useRef<WebSocket | null>(null);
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
    let connection: WebSocket | null = null;
    const fail = () => {
      if (cancelled || latest.current?.phase === 'finished') return;
      failure.current = true;
      setFailed('CONNECTION LOST — NO RESULT RECORDED. Enter returns to title.');
    };
    const open = async () => {
      try {
        admission.current ??= fetch(invitation ? `/api/battle/rooms/${invitation}/join` : `/api/battle/rooms?bestOf=${bestOf}`, { method: 'POST' })
          .then(async response => {
            if (!response.ok) throw new Error('Room unavailable');
            return await response.json() as { id?: string; capability: string };
          });
        const body = await admission.current;
        if (cancelled) return;
        const id = invitation ?? body.id!;
        const share = new URL(location.href); share.hash = `battle=${id}`;
        if (!invitation) setLink(share.href);
        const url = new URL(`/api/battle/rooms/${id}/socket`, location.origin);
        url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
        connection = new WebSocket(url, ['excel-reloaded', `seat.${body.capability}`]);
        socket.current = connection;
        connection.onmessage = event => {
          try {
            const next = JSON.parse(event.data) as FriendSnapshot;
            if (next.type !== 'snapshot' || next.version !== BATTLE_SCHEDULE_VERSION || next.phase === 'expired') { fail(); return; }
            latest.current = next;
            if (next.acknowledged >= pendingReady.current) {
              ready.current = next.ready[next.side]; setReadySent(ready.current);
            }
            setFormat(next.format);
            setSnapshot(next);
            if (next.battle && next.characters.every(Boolean)) {
              if (active.current && generation.current === next.series.battleId) active.current.receive(next);
              else {
                const created = createFriendChannel(next, message => {
                  sequence.current = message.sequence;
                  connection?.send(JSON.stringify(message));
                });
                generation.current = next.series.battleId;
                launchHeld.current = [...heldKeys.current];
                setEditing(false);
                active.current = created; setChannel(created);
                props.audioRef.current?.startRound();
              }
            }
          } catch { fail(); }
        };
        connection.onclose = fail; connection.onerror = fail;
      } catch { fail(); }
    };
    void open();
    return () => { cancelled = true; connection?.close(); };
  }, [invitation]);

  const configure = (type: 'configure' | 'ready', characterId = chosen.current, nextFormat = latest.current?.format ?? format) => {
    const state = latest.current;
    if (!state || socket.current?.readyState !== WebSocket.OPEN || type === 'ready' && ready.current) return;
    const nextSequence = Math.max(sequence.current, state.acknowledged) + 1;
    sequence.current = nextSequence;
    ready.current = type === 'ready'; setReadySent(ready.current);
    if (type === 'ready') pendingReady.current = nextSequence;
    socket.current.send(JSON.stringify({ type, sequence: nextSequence, version: BATTLE_SCHEDULE_VERSION, battleId: state.series.battleId, characterId, bestOf: nextFormat }));
  };
  const changeFormat = () => {
    const state = latest.current;
    if (!state || state.side !== 0 || state.battle && state.series.winner === null) return;
    const next = seriesFormats[(seriesFormats.indexOf(state.format) + 1) % seriesFormats.length];
    setFormat(next); configure('configure', chosen.current, next);
  };

  useEffect(() => {
    if (channel && !failed && !editing) return;
    const held = new Set(heldKeys.current);
    const down = (event: KeyboardEvent) => {
      if (event.code === 'Tab' || event.target instanceof HTMLElement && event.target.closest('.header-controls, .friend-invitation')) return;
      if (document.hidden || !document.hasFocus() || event.isComposing || event.repeat || held.has(event.code)) return;
      held.add(event.code); event.preventDefault();
      if (event.code === 'Escape' || failure.current && event.code === 'Enter') { props.onExit(false); return; }
      const direction = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -4, ArrowDown: 4 }[event.code];
      if (direction !== undefined) {
        const id = characterIds[(characterIds.indexOf(chosen.current) + direction + characterIds.length) % characterIds.length];
        chosen.current = id; setCharacter(id); configure('configure', id);
      }
      if (event.code === 'KeyF') changeFormat();
      if (event.code === 'Enter' && latest.current?.joined && socket.current?.readyState === WebSocket.OPEN) {
        props.audioRef.current?.unlock();
        configure('ready');
      }
    };
    const up = (event: KeyboardEvent) => { held.delete(event.code); };
    window.addEventListener('keydown', down); window.addEventListener('keyup', up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  }, [channel, failed, editing]);

  useEffect(() => {
    if (failed) props.audioRef.current?.setPlayback({ ...props.preferences, running: false, ending: true });
  }, [failed, props.preferences]);

  if (failed) return <main className="arcade-menu"><h1>BATTLE UNAVAILABLE</h1><p role="status">{failed}</p></main>;
  if (channel && !editing) {
    const side = snapshot!.side;
    const series = snapshot!.series;
    return <ComputerBattle {...props} key={series.battleId} characterId={chosen.current} channel={channel}
      heldCodes={launchHeld.current}
      series={{ ...series, score: [series.score[side], series.score[1 - side]], winner: series.winner === null ? null : series.winner === side ? 0 : 1 }}
      waiting={readySent}
      onConfigure={() => { configure('configure'); setEditing(true); }}
      onExit={again => again ? configure('ready') : props.onExit(false)} />;
  }
  return <><ArcadeBackdrop presetId="fractal-overdose" paletteIndex={0} reaction={null} paused={false} /><main className="arcade-menu menu-selection">
    <p className="menu-kicker">FRIEND BATTLE · PRIVATE PREPARATION</p>
    <h1 className="selection-title">CHOOSE YOUR <span>PLAYER</span></h1>
    {link && !snapshot?.joined && <div className="friend-invitation"><label>Share with your friend<input aria-label="Friend invitation link" value={link} readOnly onFocus={event => event.target.select()} /></label><button onClick={() => navigator.clipboard.writeText(link).then(() => setCopied(true)).catch(() => setCopied(false))}>{copied ? 'Copied!' : 'Copy link'}</button></div>}
    <div className="friend-format"><strong>{seriesLabel(format)}</strong>{snapshot?.side === 0 && (!snapshot.battle || snapshot.series.winner !== null) && <button onClick={changeFormat}>F · CHANGE FORMAT</button>}</div>
    <div className="character-options" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }} role="listbox" aria-label="Character">
      {characterIds.map((id: CharacterId) => <div key={id} role="option" aria-selected={id === character} className={`character-option${id === character ? ' selected' : ''}`}><ArcadeAvatar characterId={id} award={0} streak={0} paused={id !== character} /><h2>{characters[id].name}</h2></div>)}
    </div>
    <p role="status">{!snapshot ? 'Connecting…' : !snapshot.joined ? 'Waiting for your friend. Link expires in 30 minutes.' : readySent ? 'READY! Waiting for your friend…' : 'Arrows to choose. Enter when ready.'}</p>
    <p>ESC · TITLE</p>
  </main></>;
}
