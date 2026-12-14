import { useEffect, useRef, useState } from 'react';
import type { BoardEntry, AcceptedResult, LeaderboardSnapshot } from '../shared/results-contract';
import type { createResultsClient } from '../presentation/shared-results';
import './leaderboard.css';

type Client = ReturnType<typeof createResultsClient>;
const countries = new Intl.DisplayNames(['en'], { type: 'region' });

export function Leaderboard({ client, onClose, snapshot, highlightId }: { client: Client; onClose(): void; snapshot?: LeaderboardSnapshot; highlightId?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [board, setBoard] = useState<LeaderboardSnapshot | null>(snapshot ?? null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    dialog.current?.showModal();
    return () => dialog.current?.close();
  }, []);
  useEffect(() => {
    if (snapshot) return;
    let current = true;
    setError(false);
    void client.board().then(board => { if (current) setBoard(board); }).catch(() => { if (current) setError(true); });
    return () => { current = false; };
  }, [client, attempt, snapshot]);
  return <dialog ref={dialog} className="leaderboard shared-results" aria-labelledby="leaderboard-title" onCancel={event => { event.preventDefault(); onClose(); }} onKeyDown={event => {
    event.stopPropagation();
    if (event.code === 'Enter' || event.code === 'NumpadEnter') { event.preventDefault(); if (!event.repeat) onClose(); }
  }}>
    <header><h1 id="leaderboard-title">GLOBAL <span>TOP 100</span></h1><button onClick={onClose} autoFocus>{highlightId ? 'Return to results · Enter' : 'Close · Enter / Esc'}</button></header>
    <p className="board-description">{highlightId ? 'YOUR NAME. UP IN LIGHTS.' : '90-SECOND SOLO · CURRENT RULES · SUBMITTED ROUNDS'}</p>
    {error ? <p role="status">Leaderboard unavailable. Solo play is ready. <button onClick={() => setAttempt(value => value + 1)}>Try again</button></p>
      : board === null ? <p role="status">Loading leaderboard…</p>
        : board.entries.length === 0 ? <p>No shared scores yet. Make the first mark.</p>
          : <><ol className="board-top-ten">{board.entries.slice(0, 10).map((entry, index) => <Entry key={entry.id} entry={entry} rank={index + 1} highlighted={entry.id === highlightId} />)}</ol>
            <ol className="board-remaining" start={11}>{board.entries.slice(10).map((entry, index) => <Entry key={entry.id} entry={entry} rank={index + 11} highlighted={entry.id === highlightId} />)}</ol></>}
    <small>{board && `Updated ${new Date(board.updatedAt).toLocaleTimeString()}. `}Repeat rounds may occupy multiple places. Scores receive basic plausibility checks.</small>
  </dialog>;
}

function Entry({ entry, rank, highlighted }: { entry: BoardEntry; rank: number; highlighted: boolean }) {
  return <li className={highlighted ? 'board-new-entry' : undefined} aria-current={highlighted ? 'true' : undefined}><span className="board-rank">{rank}</span><strong>{entry.initials ?? '---'}</strong><span className="board-country" title={entry.country ? countries.of(entry.country) : 'Anonymous'}>{entry.country ?? '—'}</span><b>{entry.score.toLocaleString('en-US')}</b></li>;
}

export function SharedResult({ receipt, status }: { receipt: AcceptedResult | null; status: string }) {
  if (status === 'submitting') return <p className="shared-results-note" role="status">Submitting shared score…</p>;
  if (!receipt) return <p className="shared-results-note">{status === 'unavailable' ? 'Shared results unavailable.' : 'This round stayed local.'} Your score is saved in your local history.</p>;
  return <p className="shared-results-note">Shared score accepted.</p>;
}
