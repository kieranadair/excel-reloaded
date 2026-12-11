import type { CSSProperties } from 'react';
import type { CharacterId } from '../game/character-selection';
import type { RoundState } from '../game/types';
import { resultsPresentation, RESULTS_EXPLOSION_MS } from '../game/results';
import { characters } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import './results.css';

export function ResultsScreen({ state, characterId, elapsedMs, paused }: { state: RoundState; characterId: CharacterId; elapsedMs: number; paused: boolean }) {
  const { phase, displayedScore } = resultsPresentation(state.score, elapsedMs);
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
          <div className="results-awards">
            <h2>AWARDS</h2>
            {state.awards.length === 0 ? <p className="results-no-awards">NO AWARDS THIS ROUND</p> : <ul tabIndex={0} aria-label="Earned awards">{state.awards.map(award => <li key={`${award.kind}-${award.name}`} data-kind={award.kind}>
              <div><strong>{award.name}</strong><small>{award.kind === 'run' ? 'FLAWLESS RUN' : 'STREAK MILESTONE'} · {award.count} EARNED</small></div>
              {award.kind === 'run' && <span>+{award.bonus.toLocaleString('en-US')}<small>BONUS</small></span>}
            </li>)}</ul>}
            {state.awards.some(award => award.kind === 'run') && <p className="results-bonus-note">BONUSES INCLUDED IN SCORE</p>}
          </div>
        </section>}
      </div>
      {phase === 'ready' && <footer className="results-replay"><strong>PLAY AGAIN <kbd>Enter</kbd></strong><p>Back to character selection</p></footer>}
    </>}
  </main>;
}
