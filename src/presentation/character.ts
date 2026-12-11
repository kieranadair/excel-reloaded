// Replace imageUrl with a bundled character image to retain all event-driven moves.
// The default fighter is original procedural SVG from this project's first prototype.
export const arcadeCharacter = {
  name: 'Max Cells',
  tagline: 'All sheet. No surrender.',
  imageUrl: null as string | null,
  palette: {
    body: '#ddff59',
    suit: '#e048b7',
    shoes: '#d8f6ff',
    visor: '#11182a',
    belt: '#353153',
  },
  energyThresholds: [5, 10, 20],
} as const;
