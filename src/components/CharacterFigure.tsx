import { useId } from 'react';
import authoredMotion from '../assets/characters/block-motion.json';
import { characters, type CharacterId } from '../presentation/character';
import type { CharacterPlayback } from '../presentation/character-playback';

type BlockCharacterId = Exclude<CharacterId, 'max-cells'>;
type Pose = Record<string, number>;
type Motion = { durationMs: number; frames: { pose: Pose; effects: string }[] };
interface CharacterMotion {
  layers: { part: string; svg: string }[];
  pivots: Record<string, number[]>;
  idle: Motion;
  input: Motion[];
  success: Motion[];
  miss: Motion;
  signatures: Motion[];
}
const motion = authoredMotion.characters as unknown as Record<BlockCharacterId, CharacterMotion>;

export function CharacterFigure({ characterId, playback }: { characterId: BlockCharacterId; playback: CharacterPlayback }) {
  const prefix = useId().replace(/:/g, '_');
  const character = motion[characterId];
  const { reaction, elapsedMs } = playback;
  const clip = reaction.signatureIndex !== undefined ? character.signatures[reaction.signatureIndex]
    : reaction.action === 'input' ? character.input[reaction.basicIndex ?? 0]
    : reaction.action === 'success' || reaction.action === 'milestone' ? character.success[reaction.basicIndex ?? 0]
    : reaction.action === 'miss' ? character.miss : character.idle;
  const frame = clip.frames[Math.min(clip.frames.length - 1, Math.floor(elapsedMs / authoredMotion.sampleMs))];
  const pose = frame.pose;
  const scoped = (svg: string) => svg.replaceAll('url(#', `url(#${prefix}`);
  return <svg className="arcade-avatar avatar-figure block-figure" viewBox="0 0 180 250" role="img" aria-label={characters[characterId].name} overflow="visible" shapeRendering="crispEdges">
    <defs>
      <clipPath id={`${prefix}coat-top`}><rect width="180" height="140" /></clipPath>
      <clipPath id={`${prefix}coat-left`}><rect y="140" width="90" height="110" /></clipPath>
      <clipPath id={`${prefix}coat-right`}><rect x="90" y="140" width="90" height="110" /></clipPath>
    </defs>
    <g transform={`translate(${pose.x ?? 0} ${pose.y ?? 0}) rotate(${pose.turn ?? 0} 92 140)`}>
      {character.layers.map((layer, index) => {
        const [x, y] = character.pivots[layer.part] ?? [92, 140];
        const helmet = layer.part === 'helmet' && Math.abs(pose['helmet-y'] ?? 0) < .001 ? `rotate(${pose.head ?? 0} 92 82) ` : '';
        return <g key={index} transform={`${helmet}translate(${pose[`${layer.part}-x`] ?? 0} ${pose[`${layer.part}-y`] ?? 0}) rotate(${pose[layer.part] ?? 0} ${x} ${y})`} dangerouslySetInnerHTML={{ __html: scoped(layer.svg) }} />;
      })}
    </g>
    <g transform="scale(1.111111) translate(-95 -112)" className="character-power-effects" aria-hidden="true" dangerouslySetInnerHTML={{ __html: scoped(frame.effects) }} />
  </svg>;
}
