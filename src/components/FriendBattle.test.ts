import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { FriendBattle } from './FriendBattle';

it('renders the invitation waiting screen before any connection effects run', () => {
  const markup = renderToStaticMarkup(createElement(FriendBattle, {
    invitation: null, audioRef: { current: null }, characterId: 'max-cells',
    heldCodes: [], onExit: () => {},
  }));
  expect(markup).toContain('AWAITING');
  expect(markup).toContain('CHALLENGER');
  expect(markup).toContain('3:00');
});
