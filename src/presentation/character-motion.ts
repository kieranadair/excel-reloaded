import authoredMotion from '../assets/characters/block-motion.json';
import type { CharacterId } from './character';
import type { CharacterReaction } from './character-reactions';

export type BlockCharacterId = Exclude<CharacterId, 'max-cells'>;
type Pose = Record<string, number>;
export type Motion = { durationMs: number; loop: boolean; frames: { pose: Pose; effects: string }[] };
export interface CharacterMotion {
  layers: { part: string; svg: string }[];
  pivots: Record<string, number[]>;
  idle: Motion;
  input: Motion[];
  success: Motion[];
  miss: Motion;
  signatures: Motion[];
}
const motion = authoredMotion.characters as unknown as Record<BlockCharacterId, CharacterMotion>;

export const characterSampleMs = authoredMotion.sampleMs;
export const getCharacterMotion = (id: BlockCharacterId) => motion[id];

export function getCharacterClip(id: BlockCharacterId, reaction: CharacterReaction): Motion {
  const character = motion[id];
  return reaction.signatureIndex !== undefined ? character.signatures[reaction.signatureIndex]
    : reaction.action === 'input' ? character.input[reaction.basicIndex ?? 0]
    : reaction.action === 'success' || reaction.action === 'milestone' ? character.success[reaction.basicIndex ?? 0]
    : reaction.action === 'miss' ? character.miss : character.idle;
}
