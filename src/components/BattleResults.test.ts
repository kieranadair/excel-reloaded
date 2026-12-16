import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { BattleResults } from './BattleResults';

const props = {
  characters: ['max-cells', 'robocopy'] as ['max-cells', 'robocopy'],
  score: [2, 1] as [number, number], winner: 0 as 0 | 1 | null,
  ready: [false, false] as [boolean, boolean], paused: false,
  stats: { completions: 12, errors: 2, timeouts: 1, bestStreak: 8 },
};
const render = (overrides: Partial<Parameters<typeof BattleResults>[0]> = {}) => renderToStaticMarkup(createElement(BattleResults, { ...props, ...overrides }));

it('restores both fighters beside the local-first tally and gives only the winner a signature', () => {
  const markup = render();
  expect(markup.indexOf('Max Cells')).toBeLessThan(markup.indexOf('RoboCopy'));
  expect(markup).toContain('celebrating');
  expect(markup).toContain('crying');
  expect(markup).toContain('battle-result-tears');
  expect(markup).toContain('ROUNDS SCORE');
  expect(markup).toContain('2–1');
  const defeat = render({ winner: 1 });
  expect(defeat.indexOf('crying')).toBeLessThan(defeat.indexOf('celebrating'));
  expect(defeat).toContain('DEFEAT!');
});

it('shows both confirmations independently and removes the rematch action after departure', () => {
  const waiting = render({ ready: [true, false] });
  expect(waiting).toContain('READY!');
  expect(waiting).toContain('AWAITING CHALLENGER');
  expect(waiting).not.toContain('ENTER · RUN IT BACK');
  expect(render({ ready: [false, true] })).toContain('ENTER · RUN IT BACK');
  const departed = render({ opponentLeft: true, rematchUnavailable: true, ready: [true, false] });
  expect(departed).toContain('CHALLENGER CLOCKED OUT');
  expect(departed).toContain('2–1');
  expect(departed).toContain('ESC · BACK TO TITLE');
  expect(departed).not.toContain('RUN IT BACK');
  expect(departed).not.toContain('AWAITING CHALLENGER');
});

it('gives both fighters a puzzled draw pose and preserves alternate clothing for a duplicate selection', () => {
  const draw = render({ winner: null, score: [2, 1], characters: ['max-cells', 'max-cells'] });
  expect(draw).toContain('DRAW — RUN IT BACK');
  expect(draw.match(/battle-result-player puzzled/g)).toHaveLength(2);
  expect(draw).not.toContain('crying');
  expect(draw).not.toContain('celebrating');
  expect(draw).toContain('battle-alternate');
  expect(draw).toContain('2–1');
});
