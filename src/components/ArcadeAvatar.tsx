import type { CSSProperties } from 'react';
import { arcadeCharacter } from '../presentation/character';
import './avatar.css';

export type AvatarAction = 'idle' | 'input' | 'success' | 'miss' | 'milestone';

type ArcadeAvatarProps = {
  action: AvatarAction;
  actionId: number;
  award: number;
  streak: number;
  reducedEffects: boolean;
  paused: boolean;
};

const actionLabels: Record<AvatarAction, string> = {
  idle: 'READY TO EXCEL',
  input: 'LOCKED IN',
  success: 'NICE EXECUTION',
  miss: 'RESET. REFOCUS.',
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

export function ArcadeAvatar({ action, actionId, award, streak, reducedEffects, paused }: ArcadeAvatarProps) {
  const energy = arcadeCharacter.energyThresholds.filter((threshold) => streak >= threshold).length;
  const style = { '--avatar-energy': energy } as CSSProperties;
  const gainsPoints = (action === 'success' || action === 'milestone') && award > 0;

  return (
    <section
      className="avatar-zone expressive-avatar"
      data-energy={energy}
      data-reduced={reducedEffects}
      data-paused={paused}
      style={style}
      aria-label="Arcade character"
    >
      <div className="avatar-status">PLAYER 01 <span>{actionLabels[action]}</span></div>
      <div className="avatar-energy" aria-label={`Clean streak ${streak}`}>
        <span>STREAK {streak.toString().padStart(2, '0')}</span>
        <i /><i /><i />
      </div>
      <div className="avatar-orbit" aria-hidden="true" />
      {/* Only a new presentation event restarts the move. Pause changes play state. */}
      <div className="avatar-actor" data-action={action} key={actionId}>
        {arcadeCharacter.imageUrl ? (
          <img className="arcade-avatar avatar-figure" src={arcadeCharacter.imageUrl} alt={arcadeCharacter.name} />
        ) : <PixelFighter />}
        {gainsPoints && <div className="score-flare">+{award.toLocaleString('en-US')}</div>}
        {action === 'milestone' && <div className="avatar-burst" aria-hidden="true">✦</div>}
      </div>
      <div className="avatar-caption">{actionLabels[action]}</div>
    </section>
  );
}
