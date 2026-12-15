import type { Ref } from 'react';
import { seriesFormats, seriesLabel, type SeriesFormat } from '../game/battle-series';
import { characterIds, characters, characterColumns } from '../presentation/character';
import { ArcadeAvatar } from './ArcadeAvatar';
import type { ArcadeSession } from '../game/session';

export function ArcadeMenu({ screen, mode, homeOption, characterId, opponent, friendAvailable, bestOf, selectedActorRef, departureOpacity }: {
  screen: Exclude<ArcadeSession['screen'], 'round' | 'battle' | 'friend-battle' | 'hall-of-fame'>;
  selectedActorRef?: Ref<HTMLDivElement>;
  departureOpacity?: number;
  friendAvailable?: boolean;
  bestOf?: SeriesFormat;
  mode: ArcadeSession['mode'];
  homeOption: ArcadeSession['homeOption'];
  opponent: ArcadeSession['opponent'];
  characterId: ArcadeSession['characterId'];
}) {
  return <main className={`arcade-menu menu-${screen}${departureOpacity !== undefined ? ' selection-departing' : ''}`} style={departureOpacity === undefined ? undefined : { opacity: departureOpacity }} aria-hidden={departureOpacity !== undefined || undefined} inert={departureOpacity !== undefined}>
    <div className="menu-orbit" aria-hidden="true" />
    {screen === 'title' ? <>
      <p className="menu-kicker">EXCEL AT FULL THROTTLE</p>
      <h1 className="arcade-title">EXCEL<span>RELOADED</span></h1>
      <h2 className="menu-question">SELECT YOUR MODE</h2>
      <div className="mode-options" role="listbox" aria-label="Game mode">
        <div role="option" aria-selected={homeOption === 'single'} className={homeOption === 'single' ? 'menu-option selected' : 'menu-option'}><span aria-hidden="true">▶</span> SINGLE PLAYER</div>
        <div role="option" aria-selected={homeOption === 'multiplayer'} className={homeOption === 'multiplayer' ? 'menu-option selected' : 'menu-option'}><span aria-hidden="true">▶</span> BATTLE MODE<small>2 players</small></div>
        <div role="option" aria-selected={homeOption === 'hall-of-fame'} className={homeOption === 'hall-of-fame' ? 'menu-option selected' : 'menu-option'}><span aria-hidden="true">▶</span> HALL OF FAME</div>
      </div>
    </> : screen === 'battle-format' ? <>
      <p className="menu-kicker">BATTLE MODE</p>
      <h1 className="selection-title">CHOOSE YOUR <span>FORMAT</span></h1>
      <div className="mode-options" role="listbox" aria-label="Battle format">
        {seriesFormats.map(format => <div key={format} role="option" aria-selected={bestOf === format} className={`menu-option${bestOf === format ? ' selected' : ''}`}>{seriesLabel(format)}</div>)}
      </div>
    </> : screen === 'battle-options' ? <>
      <p className="menu-kicker">BATTLE MODE</p>
      <h1 className="selection-title">CHOOSE YOUR <span>OPPONENT</span></h1>
      <div className="mode-options" role="listbox" aria-label="Opponent">
        <div role="option" aria-selected={opponent === 'computer'} className={`menu-option${opponent === 'computer' ? ' selected' : ''}`}>▶ COMPUTER OPPONENT</div>
        <div role="option" aria-selected={opponent === 'friend'} aria-disabled={!friendAvailable} className={`menu-option${friendAvailable ? '' : ' unavailable'}${opponent === 'friend' ? ' selected' : ''}`}>▶ FRIEND LINK {!friendAvailable && <small>COMING SOON</small>}</div>
      </div>
    </> : <>
      <p className="menu-kicker">{mode === 'single' ? 'SOLO SCORE ATTACK' : 'COMPUTER BATTLE'}</p>
      <h1 className="selection-title">CHOOSE YOUR <span>PLAYER</span></h1>
      <div className="character-options" role="listbox" aria-label="Character" style={{ gridTemplateColumns: `repeat(${characterColumns}, minmax(0, 1fr))` }}>
        {characterIds.map(id => <div className={`character-option${id === characterId ? ' selected' : ''}`} role="option" aria-selected={id === characterId} aria-label={characters[id].name} key={id}>
          <ArcadeAvatar actorRef={id === characterId ? selectedActorRef : undefined} characterId={id} award={0} streak={0} paused={id !== characterId} />
          <h2>{characters[id].name}</h2>
        </div>)}
      </div>
      <p className="character-select-prompt">ENTER THE ARENA <kbd>Enter</kbd></p>
    </>}
    <p className="menu-keyboard-hint">Arrows to choose. Enter to start. Mouse? Wrong department.</p>
    {screen !== 'title' && screen !== 'selection' && <p className="menu-back-hint">Esc · Back</p>}
  </main>;
}
