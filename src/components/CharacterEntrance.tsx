import { useMemo } from 'react';
import type { CharacterId } from '../presentation/character';
import { characters } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import './character-entrance.css';

interface ScreenRect { left: number; top: number; width: number; height: number }
export interface CharacterOrigin { actor: ScreenRect; card: ScreenRect | null }
const CARD_FADE_MS = 350;
const ARRIVAL_MS = 1100;

export function CharacterEntrance({ origin, elapsedMs, characterId, signatureIndex, paused }: {
  origin: CharacterOrigin | null; elapsedMs: number; characterId: CharacterId; signatureIndex: number; paused: boolean;
}) {
  const width = Math.min(300, window.innerWidth * .3, window.innerHeight * .34);
  const height = width * 250 / 180;
  const target = { left: (window.innerWidth - width) / 2, top: (window.innerHeight - height) / 2 + 35, width, height };
  const source = origin?.actor ?? target;
  const progress = Math.max(0, Math.min(1, (elapsedMs - CARD_FADE_MS) / (ARRIVAL_MS - CARD_FADE_MS)));
  const blend = 1 - (1 - progress) ** 3;
  const performing = elapsedMs >= ARRIVAL_MS;
  const reaction = useMemo(() => performing ? { action: 'milestone' as const, id: 1, signatureIndex } : { action: 'idle' as const, id: 0 }, [performing, signatureIndex]);
  const card = origin?.card;

  return <main className="character-entrance" aria-label={`${characters[characterId].name} entrance`}>
    {card && elapsedMs < CARD_FADE_MS && <div className="entrance-card-outline" aria-hidden="true" style={{ left: card.left, top: card.top, width: card.width, height: card.height, opacity: 1 - elapsedMs / CARD_FADE_MS }} />}
    <div className="entrance-fighter" style={{
      left: source.left + (target.left - source.left) * blend,
      top: source.top + (target.top - source.top) * blend,
      width: source.width + (target.width - source.width) * blend,
      height: source.height + (target.height - source.height) * blend,
    }}>
      <ArcadeAvatar characterId={characterId} reaction={reaction} award={0} streak={0} paused={paused} />
    </div>
    {performing && <p className="character-speech" role="status" style={{ top: Math.max(80, target.top - 110), borderColor: characters[characterId].accent }}>
      {characters[characterId].tagline}
    </p>}
  </main>;
}
