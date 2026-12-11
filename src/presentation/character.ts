import type { CharacterId } from '../game/character-selection';
export { characterIds, characterColumns, type CharacterId } from '../game/character-selection';

export const arcadeCharacter = {
  name: 'Max Cells',
  tagline: 'All sheet. No surrender.',
  palette: { body: '#ddff59', suit: '#e048b7', shoes: '#d8f6ff', visor: '#11182a', belt: '#353153' },
  energyThresholds: [5, 10, 20],
} as const;

export type MoveTravel = 'uppercut' | 'spin' | 'strum' | 'slam' | 'slide' | 'pump' | 'scan' | 'flick' | 'rise' | 'stamp' | 'stomp' | 'copy' | 'shield' | 'orbit' | 'rocket' | 'sweep' | 'levitate' | 'push' | 'sprint';
export interface SignatureMove { name: string; travel: MoveTravel; motif: 'cell' | 'arc' | 'keyboard' | 'trail' | 'crown' | 'echo' | 'scan' | 'rain' | 'skyline' | 'file' | 'shield' | 'orbit' | 'target' | 'exhaust' | 'halo' | 'wave' | 'ribbon' | 'diamonds' | 'chart' }

export const characters: Record<CharacterId, { name: string; tagline: string; accent: string; signatures: readonly SignatureMove[] }> = {
  'max-cells': {
    name: arcadeCharacter.name, tagline: arcadeCharacter.tagline, accent: '#ddff59',
    signatures: [
      { name: 'Cell uppercut', travel: 'uppercut', motif: 'cell' },
      { name: 'Spin kick', travel: 'spin', motif: 'arc' },
      { name: 'Keyboard air guitar', travel: 'strum', motif: 'keyboard' },
      { name: 'Overhead smash', travel: 'slam', motif: 'cell' },
      { name: 'Checker slide', travel: 'slide', motif: 'trail' },
      { name: 'Crowned fists', travel: 'pump', motif: 'crown' },
    ],
  },
  'rhea-decksheet': {
    name: 'Rhea Decksheet', tagline: "I've seen spreadsheets you people wouldn't believe.", accent: '#4ce5d5',
    signatures: [
      { name: 'Coat-whip turn', travel: 'spin', motif: 'echo' },
      { name: 'Data scan', travel: 'scan', motif: 'scan' },
      { name: 'Cell-card flick', travel: 'flick', motif: 'cell' },
      { name: 'Holographic rain', travel: 'slide', motif: 'rain' },
      { name: 'Neon skyline', travel: 'rise', motif: 'skyline' },
      { name: 'Case closed', travel: 'stamp', motif: 'file' },
    ],
  },
  robocopy: {
    name: 'RoboCopy', tagline: 'Your move, spreadsheet.', accent: '#c3a6ff',
    signatures: [
      { name: 'Square shockwave', travel: 'stomp', motif: 'cell' },
      { name: 'Triple copy', travel: 'copy', motif: 'echo' },
      { name: 'Spreadsheet shield', travel: 'shield', motif: 'shield' },
      { name: 'Mechanical orbit', travel: 'orbit', motif: 'orbit' },
      { name: 'Grid lockdown', travel: 'stamp', motif: 'target' },
      { name: 'Rocket hop', travel: 'rocket', motif: 'exhaust' },
    ],
  },
  'luke-cellwalker': {
    name: 'Luke Cellwalker', tagline: 'You must feel the formulas flow around you.', accent: '#69fbff',
    signatures: [
      { name: 'Data-blade sweep', travel: 'sweep', motif: 'arc' },
      { name: 'Cell levitation', travel: 'levitate', motif: 'cell' },
      { name: 'Blade spin', travel: 'spin', motif: 'orbit' },
      { name: 'Halo landing', travel: 'slam', motif: 'halo' },
      { name: 'Cell-wave push', travel: 'push', motif: 'wave' },
      { name: 'Formula orbit', travel: 'rise', motif: 'orbit' },
    ],
  },
  'zero-cell': {
    name: 'Zero Cell', tagline: 'Hack the workbook!', accent: '#dfff48',
    signatures: [
      { name: 'Glyph storm', travel: 'strum', motif: 'keyboard' },
      { name: 'Keyboard kickflip', travel: 'spin', motif: 'keyboard' },
      { name: 'Headphone halo', travel: 'orbit', motif: 'halo' },
      { name: 'Cable pulse', travel: 'stomp', motif: 'wave' },
      { name: 'Equal-sign shuffle', travel: 'slide', motif: 'trail' },
      { name: 'Behind-the-back catch', travel: 'flick', motif: 'cell' },
    ],
  },
  'nia-array': {
    name: 'Nia Array', tagline: 'There is no mouse.', accent: '#a9ff42',
    signatures: [
      { name: 'Cell-time dodge', travel: 'shield', motif: 'cell' },
      { name: 'Palm stop', travel: 'push', motif: 'shield' },
      { name: 'Coat echoes', travel: 'spin', motif: 'echo' },
      { name: 'Data leap', travel: 'rocket', motif: 'rain' },
      { name: 'Digital selves', travel: 'copy', motif: 'echo' },
      { name: 'Grid levitation', travel: 'levitate', motif: 'shield' },
    ],
  },
  'sheet-racer': {
    name: 'Sheet Racer', tagline: 'Go, formula, go!', accent: '#ff5bc9',
    signatures: [
      { name: 'Full-throttle sprint', travel: 'sprint', motif: 'trail' },
      { name: 'Checker drift', travel: 'slide', motif: 'trail' },
      { name: 'Helmet spin', travel: 'orbit', motif: 'orbit' },
      { name: 'Finish-line jump', travel: 'slam', motif: 'ribbon' },
      { name: 'Engine rev', travel: 'strum', motif: 'exhaust' },
      { name: 'Victory skid', travel: 'slide', motif: 'ribbon' },
    ],
  },
  '0-08': {
    name: '0.08', tagline: 'Licensed to fill.', accent: '#72f0ff',
    signatures: [
      { name: 'Cufflink pulse', travel: 'rise', motif: 'halo' },
      { name: 'Spotlight turn', travel: 'spin', motif: 'halo' },
      { name: 'Six-card flick', travel: 'flick', motif: 'orbit' },
      { name: 'Diamond dossier', travel: 'rise', motif: 'diamonds' },
      { name: 'Shield slide', travel: 'slide', motif: 'shield' },
      { name: 'Watch this growth', travel: 'scan', motif: 'chart' },
    ],
  },

};
