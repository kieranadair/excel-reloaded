import type { CSSProperties } from 'react';
import { multiplierProgress } from '../game/multiplier';

export function MultiplierProgress({ streak }: { streak: number }) {
  const { multiplier, filled, total, nextMultiplier } = multiplierProgress(streak);
  const maximum = nextMultiplier === null;
  return <div className="multiplier-progress" role="progressbar" aria-label="Clean challenges toward next multiplier" aria-valuemin={0} aria-valuemax={total} aria-valuenow={filled} aria-valuetext={maximum ? `Maximum ${multiplier} times multiplier` : `${filled} of ${total} clean challenges toward ${nextMultiplier} times multiplier`} data-max={maximum}>
    <div className="multiplier-segments" style={{ '--segment-count': total } as CSSProperties} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => <i className={index < filled ? 'filled' : ''} key={index} />)}
    </div>
    <div className="multiplier-progress-label" aria-hidden="true"><span>{maximum ? 'MAX' : `NEXT ${nextMultiplier}×`}</span>{!maximum && <span>{filled} / {total}</span>}</div>
  </div>;
}
