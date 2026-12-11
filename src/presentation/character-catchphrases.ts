import type { CharacterId } from './character';

export const characterCatchphrases: Record<CharacterId, readonly string[]> = {
  'max-cells': [
    'ALL SHEET. NO SURRENDER.',
    'POWER TO THE CELLS!',
    'KEYBOARD COMBAT!',
    'GRID IT AND RIP IT!',
    'ANOTHER CELL BITES THE DUST.',
    'THAT IS HOW I ROLL UP.',
  ],
  'rhea-decksheet': [
    'MORE THAN HUMAN. MORE THAN AVERAGE.',
    'ANOTHER MODEL OFF THE STREETS.',
    'FOLLOW THE DATA.',
    'TEARS IN THE FORMULA BAR.',
    'THIS WORKBOOK HAS A PULSE.',
    'CASE CLOSED. CELLS OPEN.',
  ],
  robocopy: [
    'DEAD OR ALIVE. COPY WITH ME.',
    'PRIME DIRECTIVE: FILL DOWN.',
    'COOPERATION: FORMATTED.',
    'I WOULD BUY THAT FOR A DOLLAR.',
    'COMPLIANCE ACHIEVED.',
    'PROTECT THE SHEET. SERVE THE MODEL.',
  ],
  'luke-cellwalker': [
    'THE FORMULA IS STRONG WITH THIS ONE.',
    'THESE ARE THE CELLS YOU ARE LOOKING FOR.',
    'TRUST YOUR REFERENCES.',
    'A NEW ROW HOPE.',
    'DO. OR DO NOT. THERE IS NO MOUSE.',
    'A LARGER SHEET AWAITS.',
  ],
  'zero-cell': [
    'HACK THE WORKBOOK!',
    'ACCESS GRANTED. CHAOS ENABLED.',
    'CRASH THE GATE. KEEP THE DATA.',
    'ZERO COOL. FULL CONTROL.',
    'THIS MODEL HAS BEEN OWNED.',
    'THE KEYBOARD IS MIGHTIER.',
  ],
  'nia-array': [
    'THERE IS NO MOUSE.',
    'I KNOW FILL DOWN.',
    'FREE YOUR FORMULA.',
    'DODGE THIS. AUDIT THAT.',
    'WELCOME TO THE REAL WORKBOOK.',
    'YOU ARE THE CHOSEN RANGE.',
  ],
  'sheet-racer': [
    'GO, FORMULA, GO!',
    'FULL THROTTLE. ZERO ERRORS.',
    'ANOTHER LAP OF THE WORKBOOK!',
    'LEAVE THEM IN YOUR CELL DUST.',
    'REDLINE THE FORMULA BAR!',
    'STRAIGHT TO THE FINISH COLUMN.',
  ],
  '0-08': [
    'LICENSED TO FILL.',
    'THE NAME IS RANGE. NAMED RANGE.',
    'FORMATTED. NOT FILTERED.',
    'NO TIME TO DIVIDE BY ZERO.',
    'FOR YOUR SHEETS ONLY.',
    'MISSION COMPOUNDED.',
  ],
};

export const catchphraseMinimumCompletions = 3;
export const catchphraseChance = 0.35;
