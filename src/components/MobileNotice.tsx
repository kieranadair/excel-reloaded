import { ArcadeBackdrop } from './ArcadeBackdrop';

export function MobileNotice() {
  return <div className="game-shell">
    <ArcadeBackdrop presetId="fractal-overdose" paletteIndex={0} reaction={null} paused={false} />
    <main className="arcade-menu mobile-notice">
      <p className="menu-kicker">EXCEL AT FULL THROTTLE</p>
      <h1 className="arcade-title">EXCEL<span>RELOADED</span></h1>
      <section className="mobile-notice-message" aria-labelledby="mobile-notice-title">
        <h2 id="mobile-notice-title">THIS FIGHT NEEDS<br /><span>A KEYBOARD.</span></h2>
        <p>This game only plays on a PC or laptop.</p>
        <p>Come back with a full keyboard.<br />Those cells won’t know what hit them.</p>
      </section>
    </main>
  </div>;
}
