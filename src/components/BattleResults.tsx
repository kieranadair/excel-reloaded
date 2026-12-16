import type { BattleSide } from '../game/battle';
import type { CharacterId } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';

interface Props {
  characters: [CharacterId, CharacterId];
  score: [number, number];
  winner: BattleSide | null;
  ready: [boolean, boolean];
  paused: boolean;
  opponentLeft?: boolean;
  rematchUnavailable?: boolean;
  stats: { completions: number; errors: number; timeouts: number; bestStreak: number };
}

export function BattleResults({ characters, score, winner, ready, paused, opponentLeft, rematchUnavailable, stats }: Props) {
  const draw = winner === null;
  return <section className="battle-result" role="dialog" aria-modal="true" aria-label="Battle result">
    <p>{opponentLeft ? 'CHALLENGER CLOCKED OUT' : draw ? 'DOUBLE KNOCKOUT' : 'KNOCKOUT'}</p>
    <h1>{draw ? 'DRAW — RUN IT BACK' : winner === 0 ? 'VICTORY!' : 'DEFEAT!'}</h1>
    {opponentLeft && <p>Your challenger left the spreadsheet. Their excuses are still calculating.</p>}
    <div className="battle-result-cast">
      {characters.map((id, side) => {
        const mood = draw ? 'puzzled' : winner === side ? 'celebrating' : 'crying';
        return <div className={`battle-result-player ${mood}${side === 1 && id === characters[0] ? ' battle-alternate' : ''}`} key={side} data-paused={paused}>
          <strong className="battle-result-player-label">{side === 0 ? 'YOU' : 'OPPONENT'}</strong>
          <div className="battle-result-avatar">
            <ArcadeAvatar characterId={id} reaction={mood === 'celebrating' ? { action: 'milestone', id: 1, signatureIndex: 0 } : undefined} award={0} streak={0} paused={paused} />
            {mood === 'crying' && <div className="battle-result-tears" aria-hidden="true"><i /><i /></div>}
            {mood === 'puzzled' && <span className="battle-result-question" aria-hidden="true">?</span>}
          </div>
          {!rematchUnavailable && <div className={`battle-result-readiness${ready[side] ? ' ready' : ''}`} role="status">{ready[side] ? 'READY!' : side === 0 ? 'ENTER · RUN IT BACK' : 'AWAITING CHALLENGER…'}</div>}
        </div>;
      })}
      <div className="battle-result-score"><span>ROUNDS SCORE</span><strong>{score[0]}–{score[1]}</strong></div>
    </div>
    <div className="battle-result-stats"><span>{stats.completions} COMPLETED</span><span>{stats.errors} MISSES</span><span>{stats.timeouts} TIMED OUT</span><span>LONGEST STREAK {stats.bestStreak}</span></div>
    <p className="battle-replay">ESC · BACK TO TITLE</p>
  </section>;
}
