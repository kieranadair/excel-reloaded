import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties } from 'react';
import { characters } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import './character-entrance.css';

export const SELECTION_FADE_MS = 550;
const ARRIVAL_MS = 900;

export interface CharacterOrigin { left: number; top: number; width: number; height: number }

type Props = Omit<ComponentProps<typeof ArcadeAvatar>, 'actorRef'> & {
  origin: CharacterOrigin | null;
  elapsedMs?: number;
};

export function CharacterEntrance({ origin, elapsedMs, ...avatar }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const actor = useRef<HTMLDivElement>(null);
  const active = elapsedMs !== undefined;
  const [flight, setFlight] = useState<{ x: number; y: number; scaleX: number; scaleY: number; anchorX: number; anchorY: number; speechTop: number } | null>(null);

  useLayoutEffect(() => {
    if (!active || !actor.current || !body.current || !container.current) { setFlight(null); return; }
    const target = actor.current.getBoundingClientRect();
    const frame = body.current.getBoundingClientRect();
    const bounds = container.current.getBoundingClientRect();
    const source = origin && origin.width > 0 && origin.height > 0 ? origin : target;
    setFlight({
      x: source.left - target.left, y: source.top - target.top,
      scaleX: target.width > 0 ? source.width / target.width : 1,
      scaleY: target.height > 0 ? source.height / target.height : 1,
      anchorX: target.left - frame.left, anchorY: target.top - frame.top,
      speechTop: Math.max(0, target.top - bounds.top - 84),
    });
  }, [active, origin]);

  const progress = Math.min(1, Math.max(0, (elapsedMs ?? ARRIVAL_MS) / ARRIVAL_MS));
  const remaining = (1 - progress) ** 3;
  const style: CSSProperties | undefined = active && flight ? {
    transformOrigin: `${flight.anchorX}px ${flight.anchorY}px`,
    transform: `translate(${flight.x * remaining}px, ${flight.y * remaining}px) scale(${1 + (flight.scaleX - 1) * remaining}, ${1 + (flight.scaleY - 1) * remaining})`,
  } : undefined;

  return <div className="character-entrance" ref={container} data-entering={active || undefined}>
    <div className="character-entrance-body" ref={body} style={style}>
      <ArcadeAvatar {...avatar} actorRef={actor} />
    </div>
    {active && elapsedMs >= ARRIVAL_MS && <p className="character-speech" role="status" style={{ top: flight?.speechTop ?? 0, borderColor: characters[avatar.characterId ?? 'max-cells'].accent }}>
      {characters[avatar.characterId ?? 'max-cells'].tagline}
    </p>}
  </div>;
}
