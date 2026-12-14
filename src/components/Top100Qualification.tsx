import { useEffect, useReducer, useRef, useState, type CSSProperties } from 'react';
import { createTop100Flow, top100FlowReducer } from '../game/top100-flow';
import type { CharacterId } from '../game/character-selection';
import type { AcceptedResult, LeaderboardSnapshot } from '../shared/results-contract';
import { countryCodes } from '../shared/countries';
import { ResultsServiceError, type createResultsClient } from '../presentation/shared-results';
import { ArcadeAvatar } from './ArcadeAvatar';
import { Leaderboard } from './Leaderboard';

const countries = new Intl.DisplayNames(['en'], { type: 'region' });
const qualificationReaction = { action: 'milestone', id: 1, signatureIndex: 0 } as const;

export function Top100Qualification({ client, receipt, characterId, onComplete }: {
  client: ReturnType<typeof createResultsClient>; receipt: AcceptedResult; characterId: CharacterId; onComplete(): void;
}) {
  const [flow, dispatch] = useReducer(top100FlowReducer, undefined, createTop100Flow);
  const [snapshot, setSnapshot] = useState<LeaderboardSnapshot>();
  const [initials, setInitials] = useState('');
  const [country, setCountry] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [closedByService, setClosedByService] = useState(false);
  const [serviceFailure, setServiceFailure] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const initialsInput = useRef<HTMLInputElement>(null);
  const requestPending = useRef(false);
  useEffect(() => {
    if (flow.phase === 'complete') { onComplete(); return; }
    if (flow.phase === 'board') return;
    dialog.current?.showModal();
    return () => dialog.current?.close();
  }, [flow.phase, onComplete]);
  useEffect(() => {
    if (flow.phase === 'naming') initialsInput.current?.focus();
  }, [flow.phase]);
  useEffect(() => {
    if (flow.phase !== 'celebration') return;
    let previous = performance.now();
    let frame = 0;
    const resetClock = () => { previous = performance.now(); };
    const advance = (now: number) => {
      if (!document.hidden) dispatch({ type: 'tick', elapsedMs: now - previous });
      previous = now;
      frame = requestAnimationFrame(advance);
    };
    document.addEventListener('visibilitychange', resetClock);
    frame = requestAnimationFrame(advance);
    return () => { cancelAnimationFrame(frame); document.removeEventListener('visibilitychange', resetClock); };
  }, [flow.phase]);
  if (flow.phase === 'complete') return null;
  if (flow.phase === 'board') return <Leaderboard client={client} snapshot={snapshot} highlightId={receipt.id} onClose={() => dispatch({ type: 'close' })} />;
  return <dialog ref={dialog} className={`top100-qualification shared-results qualification-${flow.phase}`} aria-labelledby="qualification-title" onCancel={event => event.preventDefault()} onKeyDown={event => {
    event.stopPropagation();
    if (event.repeat && (event.code === 'Enter' || event.code === 'NumpadEnter')) event.preventDefault();
  }}>
    <div className="qualification-burst" aria-hidden="true">{Array.from({ length: 20 }, (_, index) => <i key={index} style={{ '--burst-angle': `${index * 18}deg`, '--burst-delay': `${index * -0.02}s` } as CSSProperties} />)}</div>
    {flow.phase === 'celebration' ? <div className="qualification-victory" role="status">
      <p>GLOBAL TOP 100</p><h1 id="qualification-title">YOU'RE <span>IN.</span></h1>
      <div className="qualification-avatar"><ArcadeAvatar characterId={characterId} reaction={qualificationReaction} award={0} streak={0} paused={false} /></div>
      <strong className="qualification-score">{receipt.score.toLocaleString('en-US')}</strong>
      <h2>SPREADSHEET ROYALTY.</h2>
    </div> : <div className="qualification-identity">
      <p>GLOBAL TOP 100 · {receipt.score.toLocaleString('en-US')}</p>
      <h1 id="qualification-title">LEAVE YOUR <span>MARK.</span></h1>
      {closedByService ? <><p role="status">{message} Your local score is safe.</p><button autoFocus onClick={onComplete}>Return to results · Enter</button></> : <form className="naming-form" onSubmit={event => {
        event.preventDefault();
        if (requestPending.current || !/^[A-Za-z]{3}$/.test(initials) || !country || !receipt.editCapability) return;
        requestPending.current = true;
        setSaving(true);
        setMessage('');
        setServiceFailure(false);
        void client.name(receipt.id, receipt.editCapability, initials, country).then(board => {
          setSnapshot(board);
          dispatch({ type: 'named' });
        }).catch(error => {
          setMessage(error instanceof Error ? error.message : 'Could not save your name. Try again.');
          if (error instanceof ResultsServiceError && [403, 410, 429].includes(error.status)) setClosedByService(true);
          else if (!(error instanceof ResultsServiceError) || error.status >= 500) setServiceFailure(true);
        }).finally(() => { requestPending.current = false; setSaving(false); });
      }}>
        <label>THREE INITIALS<input ref={initialsInput} value={initials} onChange={event => setInitials(event.target.value.replace(/[^a-z]/gi, '').toUpperCase())} minLength={3} maxLength={3} pattern="[A-Z]{3}" autoComplete="off" required disabled={saving} /></label>
        <label>COUNTRY<select value={country} onChange={event => setCountry(event.target.value)} required disabled={saving}><option value="">Choose country</option>{countryCodes.map(code => <option key={code} value={code}>{countries.of(code)}</option>)}</select></label>
        <button type="submit" disabled={saving}>{saving ? 'ADDING YOUR NAME…' : 'ENTER THE TOP 100'}</button>
        <p>Three letters. One country. Up in lights.</p>
        {message && <p role="alert">{message}</p>}
        {serviceFailure && <button type="button" className="qualification-recovery" onClick={onComplete}>Service unavailable · Return to local results</button>}
      </form>}
    </div>}
  </dialog>;
}
