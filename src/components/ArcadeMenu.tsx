import { arcadeCharacter } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import type { ArcadeSession } from '../game/session';

export function ArcadeMenu({ screen, mode, reducedEffects }: {
  screen: Exclude<ArcadeSession['screen'], 'round'>;
  mode: ArcadeSession['mode'];
  reducedEffects: boolean;
}) {
  return <main className={`arcade-menu menu-${screen}`}>
    <div className="menu-orbit" aria-hidden="true" />
    {screen === 'title' ? <>
      <p className="menu-kicker">EXCEL AT FULL THROTTLE</p>
      <h1 className="arcade-title">Excel<span>Reloaded</span></h1>
      <p className="menu-subtitle">90 seconds. All keys. Maximum damage.</p>
      <h2 className="menu-question">SELECT YOUR MODE</h2>
      <div className="mode-options" role="listbox" aria-label="Game mode">
        <div role="option" aria-selected={mode === 'single'} className={mode === 'single' ? 'menu-option selected' : 'menu-option'}><span aria-hidden="true">▶</span> SINGLE PLAYER</div>
        <div role="option" aria-selected={mode === 'multiplayer'} aria-disabled="true" className={mode === 'multiplayer' ? 'menu-option unavailable selected' : 'menu-option unavailable'}><span aria-hidden="true">▶</span> MULTIPLAYER <small>COMING SOON</small></div>
      </div>
    </> : <>
      <p className="menu-kicker">SOLO SCORE ATTACK</p>
      <h1 className="selection-title">CHOOSE YOUR <span>PLAYER</span></h1>
      <div className="character-options" role="listbox" aria-label="Character">
        <div className="character-option selected" role="option" aria-selected="true" aria-label={arcadeCharacter.name}>
          <ArcadeAvatar action="idle" actionId={0} award={0} streak={0} reducedEffects={reducedEffects} paused={false} />
          <h2>{arcadeCharacter.name}</h2>
          <p>{arcadeCharacter.tagline}</p>
        </div>
      </div>
      <p className="character-select-prompt">ENTER THE ARENA <kbd>Enter</kbd></p>
    </>}
    <p className="menu-keyboard-hint">Arrows to choose. Enter to start. Mouse? Wrong department.</p>
    {screen === 'selection' && <p className="menu-back-hint">Esc · Back to title</p>}
  </main>;
}
