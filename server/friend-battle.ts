import { seriesFormats, type SeriesFormat } from '../src/game/battle-series';

export interface FriendEnv {
  FRIEND_BATTLES_ENABLED?: string;
  BATTLE_ROOMS?: { idFromName(name: string): unknown; get(id: unknown): { fetch(request: Request): Promise<Response> } };
}
const roomId = /^[a-f0-9]{32}$/;
export function friendResponse(code: string, status = 503) {
  return Response.json({ code }, { status, headers: { 'Cache-Control': 'no-store' } });
}
async function emptyBody(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return true;
  const first = await reader.read();
  await reader.cancel();
  return first.done || !first.value?.byteLength;
}
export async function handleFriendRequest(request: Request, env: FriendEnv): Promise<Response> {
  const url = new URL(request.url);
  const enabled = env.FRIEND_BATTLES_ENABLED === 'true' && Boolean(env.BATTLE_ROOMS);
  if (url.pathname === '/api/battle/status' && request.method === 'GET') return Response.json({ enabled }, { headers: { 'Cache-Control': 'no-store' } });
  if (!enabled) return friendResponse('BATTLE_UNAVAILABLE');
  if (request.headers.get('Origin') !== url.origin) return friendResponse('BATTLE_ORIGIN', 403);
  try {
    if (url.pathname === '/api/battle/rooms' && request.method === 'POST') {
      const bestOf = Number(url.searchParams.get('bestOf') ?? 3);
      if (!seriesFormats.includes(bestOf as SeriesFormat) || !await emptyBody(request)) return friendResponse('BATTLE_REQUEST', 400);
      const directory = env.BATTLE_ROOMS!.get(env.BATTLE_ROOMS!.idFromName('directory'));
      const admitted = await directory.fetch(new Request(`${url.origin}/internal/admit`, { method: 'POST', headers: { 'CF-Connecting-IP': request.headers.get('CF-Connecting-IP') ?? 'unknown' } }));
      if (!admitted.ok) return friendResponse('BATTLE_CAPACITY', 429);
      const id = crypto.randomUUID().replaceAll('-', '');
      const created = await env.BATTLE_ROOMS!.get(env.BATTLE_ROOMS!.idFromName(id)).fetch(new Request(`${url.origin}/internal/create?bestOf=${bestOf}`, { method: 'POST' }));
      if (!created.ok) return created;
      return Response.json({ id, ...await created.json() as object }, { headers: { 'Cache-Control': 'no-store' } });
    }
    const match = /^\/api\/battle\/rooms\/([^/]+)\/(join|socket)$/.exec(url.pathname);
    if (!match || !roomId.test(match[1]) || (match[2] === 'join' ? request.method !== 'POST' : request.headers.get('Upgrade')?.toLowerCase() !== 'websocket')) return friendResponse('BATTLE_REQUEST', 400);
    if (match[2] === 'join' && !await emptyBody(request)) return friendResponse('BATTLE_REQUEST', 400);
    const directory = env.BATTLE_ROOMS!.get(env.BATTLE_ROOMS!.idFromName('directory'));
    const admitted = await directory.fetch(new Request(`${url.origin}/internal/access`, { method: 'POST', headers: { 'CF-Connecting-IP': request.headers.get('CF-Connecting-IP') ?? 'unknown' } }));
    if (!admitted.ok) return friendResponse('BATTLE_CAPACITY', 429);
    const internal = new Request(`${url.origin}/internal/${match[2]}`, match[2] === 'join' ? { method: 'POST' } : request);
    return await env.BATTLE_ROOMS!.get(env.BATTLE_ROOMS!.idFromName(match[1])).fetch(internal);
  } catch { return friendResponse('BATTLE_UNAVAILABLE'); }
}
