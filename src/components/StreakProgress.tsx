export function StreakProgress({ progress, target, bonus, awarded }: { progress: number; target: number; bonus: number; awarded: boolean }) {
  const formattedBonus = bonus.toLocaleString('en-US');
  return <div className="streak-progress" role="progressbar" aria-label={`Clean challenges toward ${formattedBonus} bonus`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={progress} aria-valuetext={`${progress} of ${target} clean challenges toward ${formattedBonus} bonus`}>
    <div className="streak-segments" style={{ gridTemplateColumns: `repeat(${target}, minmax(0, 1fr))` }} aria-hidden="true">
      {Array.from({ length: target }, (_, index) => <i className={index < progress ? 'filled' : ''} key={index} />)}
    </div>
    <div className="streak-progress-label" aria-hidden="true"><span>{awarded ? `+${formattedBonus}!` : `+${formattedBonus} BONUS`}</span></div>
  </div>;
}
