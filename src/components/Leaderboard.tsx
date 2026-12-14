import { useEffect, useRef, useState } from 'react';
import type { BoardEntry, AcceptedResult } from '../shared/results-contract';
import { countryCodes } from '../shared/countries';
import type { createResultsClient } from '../presentation/shared-results';
import './leaderboard.css';

type Client = ReturnType<typeof createResultsClient>;
const countries = new Intl.DisplayNames(['en'], { type: 'region' });

export function Leaderboard({ client, onClose }: { client: Client; onClose(): void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [entries, setEntries] = useState<BoardEntry[] | null>(null);
  const [updatedAt, setUpdatedAt] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    dialog.current?.showModal();
    return () => dialog.current?.close();
  }, []);
  useEffect(() => {
    let current = true;
    setError(false);
    void client.board().then(board => { if (current) { setEntries(board.entries); setUpdatedAt(board.updatedAt); } }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [client, attempt]);
  return <dialog ref={dialog} className="leaderboard shared-results" aria-labelledby="leaderboard-title" onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => event.stopPropagation()}>
    <header><h1 id="leaderboard-title">GLOBAL <span>TOP 100</span></h1><button onClick={onClose} autoFocus>Close · Esc</button></header>
    <p className="board-description">90-SECOND SOLO · CURRENT RULES · SUBMITTED ROUNDS</p>
    {error ? <p role="status">Leaderboard unavailable. Solo play is ready. <button onClick={() => setAttempt(value => value + 1)}>Try again</button></p>
      : entries === null ? <p role="status">Loading leaderboard…</p>
        : entries.length === 0 ? <p>No shared scores yet. Make the first mark.</p>
          : <><ol className="board-top-ten">{entries.slice(0, 10).map((entry, index) => <Entry key={entry.id} entry={entry} rank={index + 1} />)}</ol>
            <ol className="board-remaining" start={11}>{entries.slice(10).map((entry, index) => <Entry key={entry.id} entry={entry} rank={index + 11} />)}</ol></>}
    <small>{updatedAt !== null && `Updated ${new Date(updatedAt).toLocaleTimeString()}. `}Repeat rounds may occupy multiple places. Scores receive basic plausibility checks.</small>
  </dialog>;
}

function Entry({ entry, rank }: { entry: BoardEntry; rank: number }) {
  return <li><span className="board-rank">{rank}</span><strong>{entry.initials ?? '---'}</strong><span className="board-country" title={entry.country ? countries.of(entry.country) : 'Anonymous'}>{entry.country ?? '—'}</span><b>{entry.score.toLocaleString('en-US')}</b></li>;
}

export function SharedResult({ client, receipt, status }: { client: Client; receipt: AcceptedResult | null; status: string }) {
  const [initials, setInitials] = useState('');
  const [country, setCountry] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  if (status === 'submitting') return <p className="shared-results-note" role="status">Submitting shared score…</p>;
  if (!receipt) return <p className="shared-results-note">{status === 'unavailable' ? 'Shared results unavailable.' : 'This round stayed local.'} Your score is saved in your local history.</p>;
  if (!receipt.qualified || !receipt.editCapability) return <p className="shared-results-note">Shared score accepted. Your next run could reach the top 100.</p>;
  if (saved) return <p className="shared-results-note" role="status">{initials.toUpperCase()} · {countries.of(country)} — score marked!</p>;
  return <form className="shared-results naming-form" onSubmit={event => {
    event.preventDefault();
    if (saving || !country) return;
    setSaving(true);
    setMessage('');
    void client.name(receipt.id, receipt.editCapability!, initials, country).then(() => setSaved(true))
      .catch(error => setMessage(error instanceof Error ? error.message : 'Could not mark score. Replay is still ready.')).finally(() => setSaving(false));
  }}>
    <strong>TOP 100! LEAVE YOUR MARK</strong>
    <label>Three initials <input value={initials} onChange={event => setInitials(event.target.value.toUpperCase())} minLength={3} maxLength={3} pattern="[A-Za-z]{3}" autoComplete="off" required /></label>
    <label>Country <select value={country} onChange={event => setCountry(event.target.value)} required><option value="">Choose country</option>{countryCodes.map(code => <option key={code} value={code}>{countries.of(code)}</option>)}</select></label>
    <button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Mark score'}</button>
    <p>Optional. Leave it anonymous and press Enter outside this form to play again.</p>
    {message && <p role="status">{message} Your accepted score is unchanged.</p>}
  </form>;
}
