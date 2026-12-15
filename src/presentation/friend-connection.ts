import { BATTLE_SCHEDULE_VERSION } from '../game/battle-schedule';
import { friendLimits, type FriendMessage, type FriendSnapshot } from '../shared/friend-battle';

export function createFriendConnection(open: () => WebSocket, callbacks: {
  snapshot(snapshot: FriendSnapshot, restored: boolean): void;
  lost(): void;
  failed(): void;
}) {
  let socket: WebSocket | null = null;
  let stopped = false;
  let connected = false;
  let restoring = false;
  let lostAt = Date.now();
  let attempts = 0;
  let pongAt = Date.now();
  let retry: ReturnType<typeof setTimeout> | undefined;
  let deadline: ReturnType<typeof setTimeout> | undefined;
  let heartbeat: ReturnType<typeof setInterval> | undefined;
  const clear = () => { clearTimeout(retry); clearTimeout(deadline); clearInterval(heartbeat); };
  const fail = () => {
    if (stopped) return;
    stopped = true; clear(); socket?.close(); callbacks.failed();
  };
  const lose = (connection: WebSocket, code = 1006) => {
    if (stopped || connection !== socket) return;
    socket = null; connection.close(); clearInterval(heartbeat);
    if (code === 1008 || code === 1009 || code === 1001) { fail(); return; }
    if (connected) {
      connected = false; restoring = true; attempts = 0; lostAt = Date.now();
      callbacks.lost();
      deadline = setTimeout(fail, friendLimits.reconnectMs);
    }
    const delay = 500 * 2 ** attempts++;
    if (Date.now() + delay < lostAt + friendLimits.reconnectMs) retry = setTimeout(connect, delay);
  };
  const connect = () => {
    if (stopped) return;
    try {
      const connection = open(); socket = connection;
      connection.onmessage = event => {
        if (stopped || socket !== connection) return;
        if (event.data === 'pong') { pongAt = Date.now(); return; }
        try {
          const snapshot = JSON.parse(event.data) as FriendSnapshot;
          if (snapshot.type !== 'snapshot' || snapshot.version !== BATTLE_SCHEDULE_VERSION || snapshot.phase === 'expired' || snapshot.abandoned) { fail(); return; }
          const restored = restoring;
          connected = true; restoring = false; clearTimeout(deadline); clearTimeout(retry);
          clearInterval(heartbeat); pongAt = Date.now();
          heartbeat = setInterval(() => {
            if (Date.now() - pongAt >= friendLimits.reconnectMs) lose(connection);
            else if (connection.readyState === 1) connection.send('ping');
          }, 4000);
          callbacks.snapshot(snapshot, restored);
        } catch { fail(); }
      };
      connection.onclose = event => lose(connection, event.code);
      connection.onerror = () => lose(connection);
    } catch { fail(); }
  };
  deadline = setTimeout(fail, friendLimits.reconnectMs);
  connect();
  return {
    send(message: FriendMessage) {
      if (stopped || !connected || socket?.readyState !== 1) return false;
      try { socket.send(JSON.stringify(message)); return true; } catch { lose(socket!); return false; }
    },
    close() { stopped = true; clear(); socket?.close(); socket = null; },
  };
}
