import { useRef, useState, type ComponentProps } from 'react';
import { ComputerBattle } from './ComputerBattle';
import { createBattleSeries, finishSeriesBattle, nextSeriesBattle, type SeriesFormat } from '../game/battle-series';
import { characterIds } from '../presentation/character';

type Props = ComponentProps<typeof ComputerBattle> & { bestOf: SeriesFormat };
export function ComputerSeries({ bestOf, ...props }: Props) {
  const [series, setSeries] = useState(() => createBattleSeries(bestOf));
  const nextHeld = useRef(props.heldCodes);
  const current = useRef(series); current.current = series;
  const [opponentId] = useState(() => characterIds[Math.floor(Math.random() * characterIds.length)]);
  return <ComputerBattle {...props} key={series.battleId} opponentId={opponentId}
    heldCodes={nextHeld.current}
    series={series}
    onConfigure={series.winner === null ? undefined : () => props.onExit(true)}
    onComplete={result => {
      const next = finishSeriesBattle(current.current, result === 'draw' ? null : result === 'win' ? 0 : 1);
      if (next === current.current) return;
      current.current = next; setSeries(next); props.onComplete(result);
    }}
    onExit={(again, heldCodes) => {
      if (!again) { props.onExit(false); return; }
      nextHeld.current = heldCodes ?? [];
      props.audioRef.current?.startRound();
      const next = nextSeriesBattle(current.current);
      current.current = next; setSeries(next);
    }} />;
}
