import type { BattleAttack } from '../game/battle';
import { characterCatchphrases } from './character-catchphrases';
import { characters, type CharacterId } from './character';
export interface BattleEffect {
  id: number; side: 0 | 1; damage: number; start: number;
  characterId: CharacterId; signatureIndex?: number; callout?: string;
}
export type Shape = 'shockwave'|'beam'|'cards'|'storm'|'skyline'|'fault'|'clones'|'shield'|'orbit'|'net'|'rocket'|'blade'|'cells'|'symbols'|'keyboard'|'sound'|'cable'|'checker'|'flame'|'diamonds'|'chart'|'pulse';
export const extensions: Record<CharacterId, {shape:Shape;launch:number}[]> = {
 'max-cells':[{shape:'cells',launch:450},{shape:'blade',launch:500},{shape:'sound',launch:400},{shape:'fault',launch:550},{shape:'checker',launch:400},{shape:'pulse',launch:500}],
 'rhea-decksheet':[{shape:'blade',launch:800},{shape:'beam',launch:640},{shape:'cards',launch:680},{shape:'storm',launch:680},{shape:'skyline',launch:760},{shape:'fault',launch:1060}],
 robocopy:[{shape:'shockwave',launch:1060},{shape:'clones',launch:760},{shape:'shield',launch:720},{shape:'orbit',launch:1000},{shape:'net',launch:1240},{shape:'rocket',launch:1520}],
 'luke-cellwalker':[{shape:'blade',launch:680},{shape:'cells',launch:1240},{shape:'orbit',launch:1000},{shape:'shockwave',launch:1060},{shape:'shield',launch:720},{shape:'symbols',launch:900}],
 'zero-cell':[{shape:'symbols',launch:640},{shape:'keyboard',launch:800},{shape:'sound',launch:1240},{shape:'cable',launch:1060},{shape:'checker',launch:760},{shape:'keyboard',launch:1300}],
 'nia-array':[{shape:'blade',launch:1200},{shape:'shield',launch:720},{shape:'orbit',launch:1000},{shape:'rocket',launch:1520},{shape:'clones',launch:760},{shape:'pulse',launch:1240}],
 'sheet-racer':[{shape:'flame',launch:760},{shape:'checker',launch:680},{shape:'orbit',launch:900},{shape:'checker',launch:1100},{shape:'flame',launch:640},{shape:'storm',launch:1060}],
 '0-08':[{shape:'pulse',launch:720},{shape:'beam',launch:800},{shape:'cards',launch:680},{shape:'diamonds',launch:1240},{shape:'shield',launch:760},{shape:'chart',launch:640}],
};

function attackChoice(attack: BattleAttack, character: CharacterId, count: number, salt: string) {
  let hash = 2166136261;
  for (const letter of `${character}:${attack.id}:${attack.atMs}:${salt}`) hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  const parity = attack.specialOrdinal % 2;
  const choices = Array.from({ length: count }, (_, index) => index).filter(index => index % 2 === parity);
  return choices[(hash >>> 0) % choices.length];
}

export function battleCelebration(attack: BattleAttack, character: CharacterId) {
  const phrases = characterCatchphrases[character].filter(line => line.toUpperCase() !== characters[character].tagline.toUpperCase());
  return {
    signatureIndex: attackChoice(attack, character, characters[character].signatures.length, 'move'),
    callout: phrases[attackChoice(attack, character, phrases.length, 'line')],
  };
}
export function attackContactMs(launch = 0) { return launch + (launch ? 800 : 450); }
export function attackFrame(age: number, launch = 0) {
  const contact = attackContactMs(launch);
  return { flying: age >= launch && age < contact, progress: Math.max(0, Math.min(1, (age - launch) / (contact - launch))), contact: age >= contact && age < contact + 1000, done: age >= contact + 1000 };
}
export const knockoutTiming = { charge: 650, exit: 1000, settle: 450 };
export function knockoutFrame(elapsed: number, delay: number) {
  const age = elapsed - delay;
  return { charge: Math.max(0, Math.min(1, age / knockoutTiming.charge)),
    exit: Math.max(0, Math.min(1, (age - knockoutTiming.charge) / knockoutTiming.exit)),
    impact: age >= knockoutTiming.charge,
    ready: age >= knockoutTiming.charge + knockoutTiming.exit + knockoutTiming.settle };
}
