import { expect, it } from 'vitest';
import { createTop100Flow, top100FlowReducer } from './top100-flow';

it('requires the celebration before naming can hand off to the Hall of Fame page', () => {
  let flow = createTop100Flow();
  expect(top100FlowReducer(flow, { type: 'named' }).phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 2199 });
  expect(flow.phase).toBe('celebration');
  flow = top100FlowReducer(flow, { type: 'tick', elapsedMs: 1 });
  expect(flow.phase).toBe('naming');
  flow = top100FlowReducer(flow, { type: 'named' });
  expect(flow.phase).toBe('complete');
  expect(top100FlowReducer(flow, { type: 'tick', elapsedMs: 10000 }).phase).toBe('complete');
});
