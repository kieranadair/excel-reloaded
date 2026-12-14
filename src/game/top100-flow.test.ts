import { expect, it } from 'vitest';
import { createTop100Flow, top100FlowReducer } from './top100-flow';

it('requires the celebration and naming before the board can close back to results', () => {
  let flow = createTop100Flow();
  flow = top100FlowReducer(flow, { type: 'close' });
  expect(flow.phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 2199 });
  expect(flow.phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 1 });
  expect(flow.phase).toBe('naming');
  expect(top100FlowReducer(flow, { type: 'close' }).phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'named' });
  expect(flow.phase).toBe('board');
  expect(top100FlowReducer(flow, { type: 'tick', elapsedMs: 10000 }).phase).toBe('board');
  expect(top100FlowReducer(flow, { type: 'close' }).phase).toBe('complete');
});
