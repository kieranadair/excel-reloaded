import { describe, expect, it } from 'vitest';
import { CHARACTER_ENTRANCE_MS } from './round-config';
import { createSession, sessionReducer } from './session';
import { resultsPresentation } from './results';
import { characterIds } from './character-selection';
import { CHORD_PROMPTS } from './content';
import type { RoundEvent } from './types';

const press = (code: string): RoundEvent => ({ type: 'keyDown', code });
const release = (code: string): RoundEvent => ({ type: 'keyUp', code });

function choosePlayer() {
  let session = sessionReducer(createSession(), press('Enter'));
  session = sessionReducer(session, release('Enter'));
  return sessionReducer(sessionReducer(session, press('Enter')), { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
}

describe('arcade session journey', () => {
  it('opens on Single Player, selects the original character and gives the full round after countdown', () => {
    let session = createSession();
    expect(session.screen).toBe('title');
    expect(session.mode).toBe('single');
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    expect(session.round.phase).toBe('ready');
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('entrance');
    session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    expect(session.screen).toBe('round');
    expect(session.round.phase).toBe('countdown');
    session = sessionReducer(session, { type: 'tick', elapsedMs: 2999 });
    expect(session.round.roundRemainingMs).toBe(90000);
    expect(session.round.countdownRemainingMs).toBe(1);
    session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
    expect(session.round.phase).toBe('playing');
    expect(session.round.roundRemainingMs).toBe(90000);
    expect(session.round.promptRemainingMs).toBe(session.round.prompt.deadlineMs);
    expect(session.round.score).toBe(0);
    expect(session.round.errors).toBe(0);
  });
  it('enables local computer battles, gates friend links and requires fresh non-composing Enter', () => {
    let session = createSession();
    const tap = (code: string) => {
      session = sessionReducer(session, press(code));
      session = sessionReducer(session, release(code));
    };
    tap('ArrowDown'); tap('Enter');
    expect(session.screen).toBe('battle-options');
    tap('ArrowDown'); tap('Enter');
    expect(session.screen).toBe('battle-options');
    expect(session.opponent).toBe('friend');
    tap('ArrowUp'); tap('Enter');
    expect(session.screen).toBe('battle-format');
    expect(session.bestOf).toBe(3);
    tap('ArrowRight');
    expect(session.bestOf).toBe(5);
    tap('Enter');
    expect(session.screen).toBe('selection');
    session = sessionReducer(session, { type: 'keyDown', code: 'Enter', isComposing: true });
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    session = sessionReducer(session, release('Enter'));
    tap('Enter');
    expect(session.screen).toBe('battle');
    const history = session.history;
    session = sessionReducer(session, { type: 'tick', elapsedMs: 1000000 });
    expect(session.history).toBe(history);
    session = sessionReducer(session, { type: 'leaveBattle', selection: true });
    expect(session.screen).toBe('selection');
    expect(session.mode).toBe('multiplayer');
    expect(session.heldCodes).toEqual([]);
  });

  it('returns from results to selection before a fresh countdown and resets the next round', () => {
    let session = choosePlayer();
    session = sessionReducer(session, release('Enter'));
    if (session.screen === 'entrance') session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 96000 });
    expect(session.round.phase).toBe('results');
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('entrance');
    session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    expect(session.round.phase).toBe('countdown');
    expect(session.round.timeouts).toBe(0);
    expect(session.round.roundRemainingMs).toBe(90000);
  });

  it('keeps countdown and gameplay time running away from the tab, without a resume countdown', () => {
    let session = sessionReducer(choosePlayer(), { type: 'tick', elapsedMs: 1200 });
    session = sessionReducer(session, { type: 'blur' });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 1800 });
    expect(session.round.phase).toBe('playing');
    expect(session.round.roundRemainingMs).toBe(90000);
    session = sessionReducer(session, { type: 'tick', elapsedMs: 90000 });
    expect(session.round.phase).toBe('results');
    expect(session.round.score).toBe(0);
    expect(session.round.timeouts).toBeGreaterThan(0);
    expect(session.resultsElapsedMs).toBe(0);
    session = sessionReducer(session, { type: 'focus' });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
    expect(session.resultsElapsedMs).toBe(1000);
    expect(session.round.phase).toBe('results');
  });

  it('blocks keys carried through menus and countdown until they are released', () => {
    let session = createSession({ prompts: [CHORD_PROMPTS[0]], random: () => 0 });
    session = sessionReducer(session, press('ControlLeft'));
    session = sessionReducer(session, press('Enter'));
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('ArrowRight'));
    session = sessionReducer(session, release('ArrowRight'));
    session = sessionReducer(session, press('Enter'));
    session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 900 });
    session = sessionReducer(session, press('ArrowRight'));
    expect(session.characterId).toBe('rhea-decksheet');
    expect(session.round.phase).toBe('countdown');
    expect(session.round.countdownRemainingMs).toBe(2100);
    expect(session.round.roundRemainingMs).toBe(90000);
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('ShiftLeft'));
    session = sessionReducer(session, press('Digit5'));
    session = sessionReducer(session, { type: 'tick', elapsedMs: 2100 });
    expect(session.round.phase).toBe('playing');
    expect(session.round.completions).toBe(0);
    expect(session.round.errors).toBe(0);
    for (const code of ['ControlLeft', 'ShiftLeft', 'Digit5', 'ArrowRight']) session = sessionReducer(session, release(code));
    for (const code of ['ControlLeft', 'ShiftLeft', 'Digit5']) session = sessionReducer(session, press(code));
    expect(session.round.completions).toBe(1);
    expect(session.round.score).toBe(20000);
  });

  it('allows Escape back to title and keeps all menu time outside gameplay', () => {
    let session = sessionReducer(createSession(), press('Enter'));
    session = sessionReducer(session, { type: 'tick', elapsedMs: 120000 });
    expect(session.round.roundRemainingMs).toBe(90000);
    session = sessionReducer(session, press('Escape'));
    expect(session.screen).toBe('title');
    expect(session.round.phase).toBe('ready');
  });

  it('selects characters with arrows, retains the choice across replay, and defaults on a new session', () => {
    let session = sessionReducer(createSession(), press('Enter'));
    expect(session.characterId).toBe('max-cells');
    session = sessionReducer(session, press('ArrowRight'));
    expect(session.characterId).toBe('rhea-decksheet');
    session = sessionReducer(session, press('ArrowDown'));
    expect(session.characterId).toBe('nia-array');
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('Enter'));
    session = sessionReducer(session, release('Enter'));
    if (session.screen === 'entrance') session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 96000 });
    expect(session.characterId).toBe('nia-array');
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    expect(session.characterId).toBe('nia-array');
    expect(createSession().characterId).toBe('max-cells');
  });

  it.each(['zero-cell', 'nia-array', 'sheet-racer', '0-08'] as const)('plays and replays as %s from the complete roster', characterId => {
    let session = sessionReducer(createSession(), press('Enter'));
    for (let i = 0; i < characterIds.indexOf(characterId); i++) {
      session = sessionReducer(session, press('ArrowRight'));
      session = sessionReducer(session, release('ArrowRight'));
    }
    expect(session.characterId).toBe(characterId);
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('entrance');
    session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    expect(session.round.phase).toBe('countdown');
    session = sessionReducer(session, release('Enter'));
    if (session.screen === 'entrance') session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 96000 });
    expect(session.round.phase).toBe('results');
    expect(session.characterId).toBe(characterId);
    session = sessionReducer(session, press('Enter'));
    expect(session.screen).toBe('selection');
    expect(session.characterId).toBe(characterId);
  });

});

it('reveals results for three seconds without allowing skips or held-key replay', () => {
  let session = choosePlayer();
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 93000 });
  expect(session.round.phase).toBe('results');
  expect(session.resultsElapsedMs).toBe(0);
  const score = session.round.score;
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 2999 });
  expect(session.screen).toBe('round');
  expect(session.round.score).toBe(score);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, { type: 'keyDown', code: 'Enter', repeat: true });
  expect(session.screen).toBe('round');
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('selection');
});


it('shows a one-second explosion and two-second count-up while freezing earned score and gameplay', () => {
  let session = createSession({ prompts: [CHORD_PROMPTS[0]], random: () => 0 });
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
  for (const code of ['ControlLeft', 'ShiftLeft', 'Digit5']) session = sessionReducer(session, press(code));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 90000 });
  expect(session.round.score).toBe(20000);
  expect(resultsPresentation(session.round.score, session.resultsElapsedMs)).toEqual({ phase: 'explosion', displayedScore: 0 });
  session = sessionReducer(session, press('KeyX'));
  expect(session.round.errors).toBe(0);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 999 });
  expect(resultsPresentation(session.round.score, session.resultsElapsedMs).phase).toBe('explosion');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  expect(resultsPresentation(session.round.score, session.resultsElapsedMs)).toEqual({ phase: 'count-up', displayedScore: 0 });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
  expect(resultsPresentation(session.round.score, session.resultsElapsedMs)).toEqual({ phase: 'count-up', displayedScore: 10000 });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
  expect(resultsPresentation(session.round.score, session.resultsElapsedMs)).toEqual({ phase: 'ready', displayedScore: 20000 });
  expect(session.round.score).toBe(20000);
  expect(session.round.completions).toBe(1);
});

it('freezes the results reveal on focus loss and continues the remaining reward on focus return', () => {
  let session = sessionReducer(choosePlayer(), { type: 'tick', elapsedMs: 93500 });
  expect(session.resultsElapsedMs).toBe(500);
  session = sessionReducer(session, { type: 'blur' });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 60000 });
  expect(session.resultsElapsedMs).toBe(500);
  session = sessionReducer(session, { type: 'focus' });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 2499 });
  expect(session.resultsElapsedMs).toBe(2999);
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('round');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('selection');
});


it('does not pause or abort active gameplay on Escape', () => {
  let session = sessionReducer(choosePlayer(), { type: 'tick', elapsedMs: 3000 });
  session = sessionReducer(session, press('Escape'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
  expect(session.screen).toBe('round');
  expect(session.round.phase).toBe('playing');
  expect(session.round.roundRemainingMs).toBe(89000);
  expect(session.round.errors).toBe(0);
});


it('records completed solo results once and preserves best across the last 20 rounds', () => {
  let session = createSession({ prompts: [CHORD_PROMPTS[0]], durationMs: 500, random: () => 0 });
  const enter = () => {
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, press('Enter'));
  };
  enter();
  for (let round = 0; round < 22; round++) {
    enter();
    session = sessionReducer(session, release('Enter'));
    session = sessionReducer(session, { type: 'tick', elapsedMs: CHARACTER_ENTRANCE_MS });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
    if (round === 0) for (const key of ['ControlLeft', 'ShiftLeft', 'Digit5']) session = sessionReducer(session, press(key));
    session = sessionReducer(session, { type: 'tick', elapsedMs: 3500 });
    session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
    enter();
  }
  expect(session.history.recent).toHaveLength(20);
  expect(session.history.recent.every(result => result.score === 0)).toBe(true);
  expect(Object.values(session.history.bests).map(result => result.score)).toEqual([20000]);
});

it('opens friend setup only when the room service explicitly advertises availability', () => {
  const choose = (enabled: boolean) => {
    let session = createSession();
    session = sessionReducer(session, { type: 'friendAvailable', enabled });
    for (const code of ['ArrowRight', 'Enter', 'ArrowDown', 'Enter', 'Enter']) {
      session = sessionReducer(session, { type: 'keyDown', code });
      session = sessionReducer(session, { type: 'keyUp', code });
    }
    return session;
  };
  expect(choose(false).screen).toBe('battle-options');
  expect(choose(true).screen).toBe('friend-battle');
  const invited = sessionReducer(createSession(), { type: 'friendAvailable', enabled: true, invitation: true });
  expect(invited.screen).toBe('friend-battle');
  expect(invited.opponent).toBe('friend');
});


it('opens Hall of Fame from the third home option and returns only on fresh Escape', () => {
  let session = createSession();
  const tap = (code: string) => {
    session = sessionReducer(session, press(code));
    session = sessionReducer(session, release(code));
  };
  tap('ArrowDown'); tap('ArrowDown');
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('hall-of-fame');
  tap('Enter');
  expect(session.screen).toBe('hall-of-fame');
  session = sessionReducer(session, { type: 'keyDown', code: 'Escape', isComposing: true });
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('hall-of-fame');
  session = sessionReducer(session, release('Escape'));
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('title');
  expect(session.homeOption).toBe('hall-of-fame');
  session = sessionReducer(session, release('Escape'));
  tap('Enter');
  expect(session.screen).toBe('hall-of-fame');
  tap('Escape'); tap('ArrowDown'); tap('Enter');
  expect(session.screen).toBe('selection');
  expect(session.mode).toBe('single');
});


it('returns a published Hall of Fame visit to the same completed result without replaying', () => {
  let session = sessionReducer(choosePlayer(), release('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 96000 });
  const round = session.round;
  const history = session.history;
  session = sessionReducer(session, { type: 'publishedScore' });
  expect(session.screen).toBe('hall-of-fame');
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, release('Enter'));
  expect(session.screen).toBe('hall-of-fame');
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('round');
  expect(session.round).toEqual(round);
  expect(session.history).toBe(history);
  expect(session.resultsElapsedMs).toBe(3000);
  session = sessionReducer(session, release('Escape'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('selection');
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('selection');
});

it('presents the selected character before starting a fresh full countdown', () => {
  let session = sessionReducer(createSession(), press('Enter'));
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('entrance');
  expect(session.roundId).toBe('');
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('ArrowRight'));
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3399 });
  expect(session.screen).toBe('entrance');
  expect(session.characterId).toBe('max-cells');
  expect(session.round.score).toBe(0);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  expect(session.screen).toBe('round');
  expect(session.roundId).not.toBe('');
  expect(session.round.countdownRemainingMs).toBe(3000);
  expect(session.round.roundRemainingMs).toBe(90000);
  session = sessionReducer(session, { type: 'tick', elapsedMs: 2999 });
  expect(session.round.phase).toBe('countdown');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1 });
  expect(session.round.phase).toBe('playing');
  expect(session.round.roundRemainingMs).toBe(90000);
  expect(session.round.completions).toBe(0);
  expect(session.round.errors).toBe(0);
});

it('keeps the entrance visible on focus return and never spends countdown time on it', () => {
  let session = sessionReducer(createSession(), press('Enter'));
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 1000 });
  session = sessionReducer(session, { type: 'blur' });
  session = sessionReducer(session, { type: 'tick', elapsedMs: 60000 });
  expect(session.screen).toBe('entrance');
  expect(session.entranceElapsedMs).toBe(1000);
  session = sessionReducer(session, { type: 'focus' });
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('entrance');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 60000 });
  expect(session.screen).toBe('round');
  expect(session.round.phase).toBe('countdown');
  expect(session.round.countdownRemainingMs).toBe(3000);
  expect(session.round.roundRemainingMs).toBe(90000);
});

it.each(['skip', 'publish'])('carries held keys through qualification %s without accidental replay', action => {
  let session = sessionReducer(choosePlayer(), release('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 96000 });
  session = sessionReducer(session, action === 'skip' ? { type: 'qualificationSkipped', heldCodes: ['Escape', 'Enter'] } : { type: 'publishedScore', heldCodes: ['Enter'] });
  if (action === 'publish') session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('round');
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('round');
  session = sessionReducer(session, release('Enter'));
  session = sessionReducer(session, press('Enter'));
  expect(session.screen).toBe('selection');
});

it('gates results home/history keys through reveal and held-key boundaries', () => {
  let session = sessionReducer(choosePlayer(), release('Enter'));
  session = sessionReducer(session, { type: 'tick', elapsedMs: 93000 });
  session = sessionReducer(session, press('Escape'));
  session = sessionReducer(session, press('KeyR'));
  expect(session.screen).toBe('round');
  session = sessionReducer(session, { type: 'tick', elapsedMs: 3000 });
  session = sessionReducer(session, press('KeyR'));
  expect(session.resultsHistoryExpanded).toBe(false);
  session = sessionReducer(session, release('KeyR'));
  session = sessionReducer(session, press('KeyR'));
  expect(session.resultsHistoryExpanded).toBe(true);
  session = sessionReducer(session, press('KeyR'));
  expect(session.resultsHistoryExpanded).toBe(true);
  session = sessionReducer(session, release('KeyR'));
  session = sessionReducer(session, press('KeyR'));
  expect(session.resultsHistoryExpanded).toBe(false);
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('round');
  session = sessionReducer(session, release('Escape'));
  session = sessionReducer(session, press('Escape'));
  expect(session.screen).toBe('title');
  expect(session.homeOption).toBe('single');
});
