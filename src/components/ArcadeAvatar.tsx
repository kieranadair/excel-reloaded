type ArcadeAvatarProps = {
  celebrating: boolean;
  award: number;
};

export function ArcadeAvatar({ celebrating, award }: ArcadeAvatarProps) {
  return (
    <section className={`avatar-zone${celebrating ? ' avatar-celebrating' : ''}`} aria-label="Arcade character">
      <div className="avatar-status">PLAYER 01 <span>READY TO EXCEL</span></div>
      {celebrating && (
        <div className="score-flare">+{award.toLocaleString('en-US')}</div>
      )}
      <div className="avatar-orbit" />
      <svg className="arcade-avatar" viewBox="0 0 180 250" role="img" aria-label="Pixel arcade fighter" shapeRendering="crispEdges">
        <g fill="#ddff59">
          <path d="M68 18h48v12h12v40h-12v12H68V70H56V30h12z" />
          <path d="M58 88h68v68H58z" />
          <path d="M38 90h20v48H26v-18h12zM126 88h20v-25h20v50h-20v25h-20z" />
        </g>
        <path fill="#e048b7" d="M58 110h68v46H58zM58 156h26v50H58zM100 156h26v38h20v20h-46z" />
        <path fill="#d8f6ff" d="M46 206h38v18H34v-10h12zM100 214h58v18h-58z" />
        <path fill="#11182a" d="M68 38h48v12H68zM81 60h27v7H81z" />
        <path fill="#fff" d="M72 38h12v8H72zM99 38h12v8H99z" />
        <path fill="#353153" d="M58 82h68v15H58z" />
      </svg>
      <div className="avatar-caption">SPEED IS YOUR SUPERPOWER</div>
    </section>
  );
}
