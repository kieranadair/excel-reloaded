import { expect, it } from 'vitest';
import { createTop100Flow, top100FlowReducer } from './top100-flow';

it('keeps the celebration unskippable and blocks carried Escape at naming', () => {
  let flow = top100FlowReducer(createTop100Flow(), { type: 'keyDown', code: 'Escape' });
  expect(flow.phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 2199 });
  expect(flow.phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 1 });
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Escape' });
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'keyUp', code: 'Escape' });
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Escape' });
  expect(flow.phase).toBe('complete');
  expect(flow.board).toBe(null);
});

it('advances initials and a unique country without publishing, then requires fresh Enter', () => {
  let flow = top100FlowReducer(createTop100Flow(), { type: 'tick', elapsedMs: 2200 });
  flow = top100FlowReducer(flow, { type: 'initials', value: 'abc' });
  expect(flow.stage).toBe('country');
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  expect(flow.stage).toBe('continue');
  expect(flow.country).toBe('AU');
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter', repeat: true });
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'keyUp', code: 'Enter' });
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter' });
  expect(flow.phase).toBe('saving');
  const requestId = flow.requestId;
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter' });
  expect(flow.requestId).toBe(requestId);
});

const naming = () => top100FlowReducer(createTop100Flow(), { type: 'tick', elapsedMs: 2200 });
const tap = (flow: ReturnType<typeof createTop100Flow>, code: string) => top100FlowReducer(top100FlowReducer(flow, { type: 'keyDown', code }), { type: 'keyUp', code });

it('chooses Austria from Au with arrows and keeps country confirmation separate from publication', () => {
  let flow = top100FlowReducer(naming(), { type: 'initials', value: 'ABC' });
  flow = top100FlowReducer(flow, { type: 'country', value: 'aU' });
  expect(flow.stage).toBe('country');
  flow = tap(flow, 'ArrowDown');
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter' });
  expect(flow.country).toBe('AT');
  expect(flow.stage).toBe('continue');
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter' });
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'keyUp', code: 'Enter' });
  expect(tap(flow, 'Enter').phase).toBe('saving');
});

it('reopens an automatic country choice without trapping the same query and preserves fields', () => {
  let flow = top100FlowReducer(naming(), { type: 'initials', value: 'ABC' });
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  flow = tap(flow, 'Backspace');
  expect(flow.stage).toBe('country');
  expect(flow.countryQuery).toBe('Austra');
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  expect(flow.stage).toBe('country');
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austr' });
  expect(flow.stage).toBe('country');
  expect(flow.country).toBe(null);
  expect(tap(flow, 'ArrowRight').stage).toBe('country');
  flow = tap(flow, 'Enter');
  expect(flow.country).toBe('AU');
  flow = tap(tap(flow, 'ArrowLeft'), 'ArrowLeft');
  expect(flow.stage).toBe('initials');
  expect(flow.initials).toBe('ABC');
  expect(flow.country).toBe('AU');
  flow = top100FlowReducer(flow, { type: 'initials', value: 'XY' });
  expect(tap(flow, 'ArrowRight').stage).toBe('initials');
  flow = top100FlowReducer(flow, { type: 'initials', value: 'XYZ' });
  expect(tap(flow, 'ArrowRight').stage).toBe('continue');
});

it('rejects blocked initials and incomplete or broad countries and waits for composition to finish', () => {
  let flow = top100FlowReducer(naming(), { type: 'initials', value: 'KKK' });
  expect(flow.stage).toBe('initials');
  expect(flow.message).not.toBe('');
  flow = top100FlowReducer(flow, { type: 'initials', value: 'ABC', composing: true });
  expect(flow.stage).toBe('initials');
  flow = top100FlowReducer(flow, { type: 'initials', value: 'ABC' });
  for (const value of ['', 'A', 'zzzz']) {
    flow = top100FlowReducer(flow, { type: 'country', value });
    flow = tap(flow, 'Enter');
    expect(flow.stage).toBe('country');
    expect(flow.country).toBe(null);
  }
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra', composing: true });
  expect(flow.stage).toBe('country');
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  expect(flow.stage).toBe('continue');
  expect(tap(flow, 'ArrowDown').stage).toBe('continue');
});

it('preserves recoverable input, ignores stale save replies and allows Escape after failure', () => {
  let flow = top100FlowReducer(naming(), { type: 'initials', value: 'ABC' });
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  flow = tap(flow, 'Enter');
  const firstRequest = flow.requestId;
  flow = top100FlowReducer(flow, { type: 'blur' });
  expect(flow.heldCodes).toEqual([]);
  flow = top100FlowReducer(flow, { type: 'failed', requestId: firstRequest, message: 'Try again', terminal: false });
  expect(flow.country).toBe('AU');
  expect(flow.initials).toBe('ABC');
  flow = tap(flow, 'Enter');
  flow = top100FlowReducer(flow, { type: 'saved', requestId: firstRequest, board: { entries: [], updatedAt: 1 } });
  expect(flow.phase).toBe('saving');
  flow = top100FlowReducer(flow, { type: 'failed', requestId: flow.requestId, message: 'Unavailable', terminal: false });
  flow = tap(flow, 'Escape');
  expect(flow.phase).toBe('complete');
  const skipped = flow;
  flow = top100FlowReducer(flow, { type: 'saved', requestId: firstRequest, board: { entries: [], updatedAt: 1 } });
  expect(flow).toEqual(skipped);
  expect(flow.board).toBe(null);
});

it('hands a successful snapshot off once and makes terminal errors keyboard escapable', () => {
  let flow = top100FlowReducer(naming(), { type: 'initials', value: 'ABC' });
  flow = top100FlowReducer(flow, { type: 'country', value: 'Austra' });
  flow = top100FlowReducer(flow, { type: 'keyDown', code: 'Enter' });
  const board = { entries: [{ id: 'saved', initials: 'ABC', country: 'AU', score: 100, acceptedAt: 1 }], updatedAt: 2 };
  const saved = top100FlowReducer(flow, { type: 'saved', requestId: flow.requestId, board });
  expect(saved.phase).toBe('complete');
  expect(saved.board).toEqual(board);
  expect(saved.heldCodes).toContain('Enter');
  flow = top100FlowReducer(flow, { type: 'failed', requestId: flow.requestId, message: 'Naming window closed', terminal: true });
  expect(tap(flow, 'ArrowLeft').stage).toBe('continue');
  flow = top100FlowReducer(flow, { type: 'keyUp', code: 'Enter' });
  expect(tap(flow, 'Enter').phase).toBe('complete');
});
