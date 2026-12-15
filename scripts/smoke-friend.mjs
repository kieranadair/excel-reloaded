import { fetch, WebSocket, EnvHttpProxyAgent } from 'undici';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export function smokeTarget(args) {
  if (args.length !== 3 || args[0] !== '--url' || args[2] !== '--confirm-live') throw new Error('Use --url https://your-game.example --confirm-live (creates one temporary room).');
  const url = new URL(args[1]);
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  if (url.username || url.password || url.search || url.hash || url.pathname !== '/' || (url.protocol !== 'https:' && !(local && url.protocol === 'http:'))) throw new Error('Use a plain HTTPS origin, or HTTP localhost.');
  return url.origin;
}
export async function smokeFriend(origin) {
  const dispatcher = new EnvHttpProxyAgent();
  const controller = new AbortController();
  const deadline = setTimeout(() => controller.abort(), 20_000);
  const clients = [];
  let stage = 'create room';
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const check = condition => { if (!condition) throw new Error(stage); };
  const until = async predicate => {
    const started = Date.now();
    while (!predicate()) {
      if (controller.signal.aborted || Date.now() - started > 6000 || clients.some(client => client.failed)) throw new Error(stage);
      await wait(40);
    }
  };
  const post = path => fetch(origin + path, { method: 'POST', headers: { Origin: origin }, signal: controller.signal, dispatcher });
  function connect(id, capability) {
    const socket = new WebSocket(origin.replace(/^http/, 'ws') + `/api/battle/rooms/${id}/socket`, { protocols: ['excel-reloaded', `seat.${capability}`], headers: { Origin: origin }, dispatcher });
    let snapshot; let sequence = 0;
    const client = {
      failed: false,
      get state() { return snapshot; },
      send(type, extra = {}) {
        check(snapshot && socket.readyState === 1);
        const sent = ++sequence;
        socket.send(JSON.stringify({ type, sequence: sent, version: snapshot.version, battleId: snapshot.series.battleId, ...extra }));
        return sent;
      },
      close() { clearInterval(ping); if (socket.readyState === 1) socket.close(1000); },
    };
    socket.addEventListener('error', () => { client.failed = true; });
    socket.addEventListener('message', event => {
      if (event.data === 'pong') return;
      try {
        const value = JSON.parse(event.data);
        if (value.type !== 'snapshot') { client.failed = true; return; }
        snapshot = value; sequence = Math.max(sequence, value.acknowledged);
      } catch { client.failed = true; }
    });
    const ping = setInterval(() => { if (socket.readyState === 1) socket.send('ping'); }, 4000);
    clients.push(client); return client;
  }
  try {
    const response = await post('/api/battle/rooms?bestOf=1'); check(response.status === 200);
    const hostSeat = await response.json();
    stage = 'join room';
    const joined = await post(`/api/battle/rooms/${hostSeat.id}/join`); check(joined.status === 200);
    const guestSeat = await joined.json();
    stage = 'authenticate both sockets';
    const host = connect(hostSeat.id, hostSeat.capability);
    let guest = connect(hostSeat.id, guestSeat.capability);
    await until(() => host.state && guest.state);
    check(host.state.side === 0 && guest.state.side === 1);
    check(JSON.stringify(host.state.prompts) === JSON.stringify(guest.state.prompts));
    stage = 'mutual ready/countdown';
    host.send('ready', { characterId: 'max-cells', bestOf: 1 });
    await until(() => host.state.acknowledged === 1); check(host.state.phase === 'waiting');
    guest.send('ready', { characterId: 'robocopy', bestOf: 1 });
    await until(() => host.state.phase === 'playing' && guest.state.phase === 'playing');
    stage = 'completion acknowledgement and authoritative damage';
    await wait(220);
    const round = host.state.battle.players[0];
    const sequence = host.send('complete', { index: 0, promptId: round.prompt.id });
    await until(() => host.state.acknowledged >= sequence);
    check(host.state.battle.health[0] === 1000 && host.state.battle.health[1] < 1000);
    stage = 'same-seat reconnect'; guest.close();
    guest = connect(hostSeat.id, guestSeat.capability);
    await until(() => guest.state && host.state.disconnectedAt[1] === null);
    check(guest.state.side === 1 && !guest.state.departed[1]);
    console.log('PASS friend create/join, shared deck, both-ready/countdown, damage and same-seat reconnect.');
  } catch { throw new Error(`Friend smoke failed at: ${stage}. No credentials or room identifiers logged.`); }
  finally {
    clearTimeout(deadline);
    for (const client of clients) {
      try { if (client.state && !client.state.departed[client.state.side]) client.send('quit'); } catch {}
    }
    await wait(250);
    for (const client of clients) client.close();
    await dispatcher.destroy();
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  if (process.argv.includes('--help')) console.log('npm run smoke:friend -- --url https://your-game.example --confirm-live\nOpt-in, one temporary room, 20second deadline, no leaderboard writes.');
  else {
    try { await smokeFriend(smokeTarget(process.argv.slice(2))); }
    catch (error) { console.error(error.message); process.exitCode = 1; }
  }
}
