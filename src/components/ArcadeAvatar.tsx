import { RunProgress } from './RunPresentation';
import type { ThemedRun } from '../game/types';
import type { CSSProperties } from 'react';
import { CharacterFigure, characterAtlasLayout } from './CharacterFigure';
import { SignatureEffects } from './SignatureEffects';
import type { CharacterReaction, AvatarAction } from '../presentation/character-reactions';
import { arcadeCharacter, characters, type CharacterId } from '../presentation/character';
import './avatar.css';

export type { AvatarAction } from '../presentation/character-reactions';

type ArcadeAvatarProps = {
  characterId?: CharacterId;
  reaction?: CharacterReaction;
  award: number;
  streak: number;
  reducedEffects: boolean;
  paused: boolean;
  run?: ThemedRun | null;
  runBonus?: number;
};

const actionLabels: Partial<Record<AvatarAction, string>> = {
  input: 'LOCKED IN',
  success: 'NICE EXECUTION',
  milestone: 'LIMIT BREAK',
};

function PixelFighter() {
  const palette = arcadeCharacter.palette;
  return (
    <svg className="arcade-avatar avatar-figure" viewBox="0 0 180 250" role="img" aria-label={arcadeCharacter.name} shapeRendering="crispEdges">
      <g className="avatar-head">
        <path fill={palette.body} d="M68 18h48v12h12v40h-12v12H68V70H56V30h12z" />
        <path fill={palette.visor} d="M68 38h48v12H68zM81 60h27v7H81z" />
        <path fill="#fff" d="M72 38h12v8H72zM99 38h12v8H99z" />
      </g>
      <g className="avatar-arm avatar-arm-left" fill={palette.body}>
        <path d="M38 90h20v48H26v-18h12z" />
      </g>
      <g className="avatar-arm avatar-arm-right" fill={palette.body}>
        <path d="M126 88h20v-25h20v50h-20v25h-20z" />
      </g>
      <path fill={palette.body} d="M58 88h68v68H58z" />
      <path fill={palette.suit} d="M58 110h68v46H58z" />
      <path fill={palette.belt} d="M58 82h68v15H58z" />
      <g className="avatar-leg avatar-leg-left">
        <path fill={palette.suit} d="M58 156h26v50H58z" />
        <path fill={palette.shoes} d="M46 206h38v18H34v-10h12z" />
      </g>
      <g className="avatar-leg avatar-leg-right">
        <path fill={palette.suit} d="M100 156h26v38h20v20h-46z" />
        <path fill={palette.shoes} d="M100 214h58v18h-58z" />
      </g>
    </svg>
  );
}

export function ArcadeAvatar({ characterId = 'max-cells', reaction = { action: 'idle', id: 0 }, award, streak, reducedEffects, paused, run, runBonus = 0 }: ArcadeAvatarProps) {
  const { action, id: actionId } = reaction;
  const energy = arcadeCharacter.energyThresholds.filter((threshold) => streak >= threshold).length;
  const character = characters[characterId];
  const signature = reaction?.signatureIndex !== undefined ? character.signatures[reaction.signatureIndex] : undefined;
  const suppressAtlasEffect = reducedEffects && signature && ['echo', 'trail', 'rain', 'arc', 'orbit', 'wave', 'exhaust', 'halo'].includes(signature.motif);
  const frame = suppressAtlasEffect ? characterAtlasLayout.idleFrame : signature ? reaction.signatureIndex! + 1 : action === 'success' || action === 'milestone' ? characterAtlasLayout.completionFrame : characterAtlasLayout.idleFrame;
  const style = { '--avatar-energy': energy, '--character-accent': character.accent } as CSSProperties;
  const gainsPoints = (action === 'success' || action === 'milestone') && award > 0;

  return (
    <section
      className="avatar-zone expressive-avatar"
      data-character={characterId}
      data-energy={energy}
      data-reduced={reducedEffects}
      data-paused={paused}
      style={style}
      aria-label={character.name}
    >
      {run && <RunProgress run={run} bonus={runBonus} />}
      <div className="avatar-orbit" aria-hidden="true" />
      {/* Only a new presentation event restarts the move. Pause changes play state. */}
      <div className="avatar-actor" data-action={action} data-travel={signature?.travel} data-basic={reaction?.basicIndex} key={actionId}>
        <div className="avatar-performance">
          {characterId === 'max-cells' ? <PixelFighter /> : <CharacterFigure characterId={characterId} frame={frame} />}
          {signature && <SignatureEffects move={signature} reducedEffects={reducedEffects} />}
        </div>
        {gainsPoints && <div className="score-flare">+{award.toLocaleString('en-US')}</div>}
        {action === 'milestone' && <div className="avatar-burst" aria-hidden="true">✦</div>}
      </div>
      {(signature || actionLabels[action]) && <div className="avatar-caption">{signature?.name ?? actionLabels[action]}</div>}
    </section>
  );
}
