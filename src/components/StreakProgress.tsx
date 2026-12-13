import { CLEAN_GROUP_SIZE } from '../game/round-config';

export function StreakProgress({ streak, awarded }: { streak: number; awarded: boolean }) {
  const filled = awarded ? CLEAN_GROUP_SIZE : streak % CLEAN_GROUP_SIZE;
  return <div className="streak-progress" role="progressbar" aria-label="Clean challenges toward 50,000 bonus" aria-valuemin={0} aria-valuemax={CLEAN_GROUP_SIZE} aria-valuenow={filled} aria-valuetext={`${filled} of 5 clean challenges toward 50,000 bonus`}>
    <div className="streak-segments" aria-hidden="true">
      {Array.from({ length: CLEAN_GROUP_SIZE }, (_, index) => <i className={index < filled ? 'filled' : ''} key={index} />)}
    </div>
    <div className="streak-progress-label" aria-hidden="true"><span>{awarded ? '+50,000!' : '+50,000 BONUS'}</span></div>
  </div>;
}
