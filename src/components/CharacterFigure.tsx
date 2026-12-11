import { atlasLayout } from '../assets/characters/provenance.json';
import zeroAtlas from '../assets/characters/zero-cell.png';
import niaAtlas from '../assets/characters/nia-array.png';
import racerAtlas from '../assets/characters/sheet-racer.png';
import spyAtlas from '../assets/characters/0-08.png';
import rheaAtlas from '../assets/characters/rhea-decksheet.png';
import roboAtlas from '../assets/characters/robocopy.png';
import lukeAtlas from '../assets/characters/luke-cellwalker.png';
import { characters, type CharacterId } from '../presentation/character';

export const characterAtlasLayout = { ...atlasLayout, cellWidth: atlasLayout.width / atlasLayout.columns, cellHeight: atlasLayout.height / atlasLayout.rows };
type SpriteCharacterId = Exclude<CharacterId, 'max-cells'>;

const atlases: Record<SpriteCharacterId, string> = {
  'rhea-decksheet': rheaAtlas, robocopy: roboAtlas, 'luke-cellwalker': lukeAtlas,
  'zero-cell': zeroAtlas, 'nia-array': niaAtlas, 'sheet-racer': racerAtlas, '0-08': spyAtlas,
};

export function CharacterFigure({ characterId, frame }: { characterId: SpriteCharacterId; frame: number }) {
  const { columns, rows, cellWidth, cellHeight } = characterAtlasLayout;
  return <svg className="arcade-avatar avatar-figure sprite-figure" viewBox={`0 0 ${cellWidth} ${cellHeight}`} role="img" aria-label={characters[characterId].name} overflow="hidden">
    <image href={atlases[characterId]} x={-(frame % columns) * cellWidth} y={-Math.floor(frame / columns) * cellHeight} width={columns * cellWidth} height={rows * cellHeight} />
  </svg>;
}
