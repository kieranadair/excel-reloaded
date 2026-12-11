import rheaAtlas from '../assets/characters/rhea-decksheet.png';
import roboAtlas from '../assets/characters/robocopy.png';
import lukeAtlas from '../assets/characters/luke-cellwalker.png';
import { characters, type CharacterId } from '../presentation/character';

const atlases: Partial<Record<CharacterId, string>> = {
  'rhea-decksheet': rheaAtlas, robocopy: roboAtlas, 'luke-cellwalker': lukeAtlas,
};

export function CharacterFigure({ characterId, frame }: { characterId: CharacterId; frame: number }) {
  return <svg className="arcade-avatar avatar-figure sprite-figure" viewBox="0 0 384 512" role="img" aria-label={characters[characterId].name} overflow="hidden">
    <image href={atlases[characterId]} x={-(frame % 4) * 384} y={-Math.floor(frame / 4) * 512} width="1536" height="1024" />
  </svg>;
}
