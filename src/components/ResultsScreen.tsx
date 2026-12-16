import { roundCohort, soloCohort, type SoloHistory } from '../game/solo-history';
import { useEffect, useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import type { CharacterId } from '../game/character-selection';
import type { RoundState } from '../game/types';
import { resultsPresentation, RESULTS_EXPLOSION_MS } from '../game/results';
import { ArcadeAvatar } from './ArcadeAvatar';
import './results.css';

export function ResultsScreen({ state, characterId, elapsedMs, paused, history, historyExpanded, benchmarks, replayReady = true }: { state: RoundState; characterId: CharacterId; elapsedMs: number; paused: boolean; history: SoloHistory; historyExpanded: boolean; benchmarks?: ReactNode; replayReady?: boolean }) {
  const page = useRef<HTMLElement>(null);
  useEffect(() => { window.scrollTo(0, 0); page.current?.focus({ preventScroll: true }); }, []);
  const { phase, displayedScore } = resultsPresentation(state.score, elapsedMs);
  const cohort = roundCohort(state);
  const best = history.bests[cohort];
  const recent = history.recent.filter(result => soloCohort(result) === cohort);
  const newBest = recent[0]?.id === best?.id;
  const visibleRecent = recent.slice(0, historyExpanded ? recent.length : 3);
  const reaction = useMemo(() => phase === 'count-up' ? { action: 'milestone' as const, id: 1, signatureIndex: 0 } : { action: 'idle' as const, id: 0 }, [phase]);
  return <main ref={page} tabIndex={-1} className={`results-screen results-${phase}`} aria-label="Round results" data-paused={paused} style={{ '--results-explosion-duration': `${RESULTS_EXPLOSION_MS}ms` } as CSSProperties}>
    {phase === 'explosion' ? <div className="results-explosion" aria-hidden="true">
      <div className="results-shockwave" />
      <div className="results-shockwave second-wave" />
      {Array.from({ length: 16 }, (_, index) => <i key={index} style={{ '--ray-angle': `${index * 22.5}deg` } as CSSProperties} />)}
      <strong>TIME UP!</strong>
    </div> : <>
      <div className="results-layout">
        <aside className="results-player" aria-label="Your character">
          <ArcadeAvatar characterId={characterId} reaction={reaction} award={0} streak={0} paused={paused} showDialogue={false} />
        </aside>
        <div className="results-content">
          <header className="results-heading">
            <p>ROUND COMPLETE</p>
            <h1>TOTAL SCORE</h1>
            <div className="results-final-score" aria-label={`Final score ${state.score.toLocaleString('en-US')}`}><span aria-hidden="true">{displayedScore.toLocaleString('en-US', { minimumIntegerDigits: 6 })}</span></div>
            {phase === 'ready' && replayReady && <div className="results-replay"><strong>PLAY AGAIN <kbd>Enter</kbd></strong><span>Esc · BACK TO TITLE</span><small>↑ ↓ Scroll</small></div>}
          </header>
          {phase === 'ready' && <div className="results-summary">
            <dl className="results-statistics">
              <div><dt>COMPLETED</dt><dd>{state.completions}</dd></div>
              <div><dt>BEST STREAK</dt><dd>{state.bestStreak}</dd></div>
              <div><dt>MISSES</dt><dd>{state.errors}</dd></div>
              <div><dt>TIMED OUT</dt><dd>{state.timeouts}</dd></div>
            </dl>
            <section className="results-awards" aria-labelledby="awards-title">
              <h2 id="awards-title">ACCOMPLISHMENTS</h2>
              {state.awards.length === 0 ? <p className="results-no-awards">NO AWARDS THIS ROUND</p> : <ul>{state.awards.map(award => <li key={award.id}><strong>{award.name}{award.target !== undefined && ` · ${award.target} STREAK`}</strong><span>+{award.bonus.toLocaleString('en-US')}</span></li>)}</ul>}
            </section>
            {benchmarks}
            <section className="results-history" aria-label="Your solo history">
              <div className="personal-best"><span>{newBest ? 'NEW PERSONAL BEST' : 'PERSONAL BEST'}</span><strong>{best?.score.toLocaleString('en-US') ?? '—'}</strong></div>
              <h2>RECENT ROUNDS</h2>
              <ol>{visibleRecent.map(result => <li key={result.id}><time dateTime={new Date(result.completedAt).toISOString()}>{new Date(result.completedAt).toLocaleString()}</time><strong>{result.score.toLocaleString('en-US')}</strong><span>{result.completions} completed · {result.errors} misses · {result.timeouts} timed out</span></li>)}</ol>
              {recent.length > 3 && <p className="recent-rounds-key">R · {historyExpanded ? 'HIDE OLDER ROUNDS' : 'OLDER ROUNDS'}</p>}
            </section>
          </div>}
        </div>
      </div>
    </>}
  </main>;
}
