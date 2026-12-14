import { roundCohort, soloCohort, type SoloHistory } from '../game/solo-history';
import type { CSSProperties, ReactNode } from 'react';
import type { CharacterId } from '../game/character-selection';
import type { RoundState } from '../game/types';
import { resultsPresentation, RESULTS_EXPLOSION_MS } from '../game/results';
import { characters } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import './results.css';

export function ResultsScreen({ state, characterId, elapsedMs, paused, history, historySaved, sharedResult, benchmarks, replayReady = true }: { state: RoundState; characterId: CharacterId; elapsedMs: number; paused: boolean; history: SoloHistory; historySaved: boolean; sharedResult?: ReactNode; benchmarks?: ReactNode; replayReady?: boolean }) {
  const { phase, displayedScore } = resultsPresentation(state.score, elapsedMs);
  const cohort = roundCohort(state);
  const best = history.bests[cohort];
  const recent = history.recent.filter(result => soloCohort(result) === cohort);
  const newBest = recent[0]?.id === best?.id;
  return <main className={`results-screen results-${phase}`} aria-label="Round results" data-paused={paused} style={{ '--results-explosion-duration': `${RESULTS_EXPLOSION_MS}ms` } as CSSProperties}>
    {phase === 'explosion' ? <div className="results-explosion" aria-hidden="true">
      <div className="results-shockwave" />
      <div className="results-shockwave second-wave" />
      {Array.from({ length: 16 }, (_, index) => <i key={index} style={{ '--ray-angle': `${index * 22.5}deg` } as CSSProperties} />)}
      <strong>TIME UP!</strong>
    </div> : <>
      <header className="results-heading">
        <p>ROUND COMPLETE</p>
        <h1>TOTAL SCORE</h1>
        <div className="results-final-score" aria-label={`Final score ${state.score.toLocaleString('en-US')}`}><span aria-hidden="true">{displayedScore.toLocaleString('en-US', { minimumIntegerDigits: 6 })}</span></div>
      </header>
      <div className="results-body">
        <section className="results-player" aria-label="Your character">
          <ArcadeAvatar characterId={characterId} award={0} streak={0} paused={paused} />
          <h2>{characters[characterId].name}</h2>
          <p>{characters[characterId].tagline}</p>
        </section>
        {phase === 'ready' && <section className="results-summary" aria-label="Round statistics and awards">
          <dl className="results-statistics">
            <div><dt>COMPLETED</dt><dd>{state.completions}</dd></div>
            <div><dt>BEST STREAK</dt><dd>{state.bestStreak}</dd></div>
            <div><dt>MISSES</dt><dd>{state.errors}</dd></div>
            <div><dt>TIMED OUT</dt><dd>{state.timeouts}</dd></div>
          </dl>
          {sharedResult}
          <section className="results-history" aria-label="Your solo history">
            <div className="personal-best"><span>{newBest ? 'NEW PERSONAL BEST' : 'PERSONAL BEST'}</span><strong>{best?.score.toLocaleString('en-US') ?? '—'}</strong></div>
            <details><summary>RECENT ROUNDS · {recent.length}</summary>
              <ol>{recent.map(result => <li key={result.id}><time dateTime={new Date(result.completedAt).toISOString()}>{new Date(result.completedAt).toLocaleString()}</time><strong>{result.score.toLocaleString('en-US')}</strong><span>{result.completions} completed · {result.errors} misses · {result.timeouts} timed out</span></li>)}</ol>
            </details>
            <p>{historySaved ? 'Saved on this browser. Clearing site data removes your history.' : 'Browser storage unavailable. History lasts for this visit only.'}</p>
          </section>
          {benchmarks}
          <div className="results-awards">
            <h2>ACCOMPLISHMENTS</h2>
            {state.awards.length === 0 ? <p className="results-no-awards">NO AWARDS THIS ROUND</p> : <ul tabIndex={0} aria-label="Earned awards">{state.awards.map(award => <li key={award.id} data-kind={award.kind}>
              <div><strong>{award.name}</strong><small>{award.kind === 'run' ? 'FLAWLESS RUN' : 'FIVE CLEAN'}</small></div>
              <span>+{award.bonus.toLocaleString('en-US')}<small>BONUS</small></span>
            </li>)}</ul>}
            {state.awards.length > 0 && <p className="results-bonus-note">BONUSES INCLUDED IN SCORE</p>}
          </div>
        </section>}
      </div>
      {phase === 'ready' && replayReady && <footer className="results-replay"><strong>PLAY AGAIN <kbd>Enter</kbd></strong><p>Back to character selection</p></footer>}
    </>}
  </main>;
}
