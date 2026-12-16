import { FRIEND_PROTOCOL_VERSION, friendLimits, type FriendMessage, type FriendSnapshot } from '../shared/friend-battle';

export function createFriendConnection(open: () => WebSocket, callbacks: {
  snapshot(snapshot: FriendSnapshot, restored: boolean): void;
  lost(): void;
  failed(): void;
  expired?(snapshot: FriendSnapshot): void;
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
  let acknowledgement: ReturnType<typeof setTimeout> | undefined;
  const pending = new Map<number, number>();
  const clear = () => { clearTimeout(retry); clearTimeout(deadline); clearInterval(heartbeat); clearTimeout(acknowledgement); };
  const fail = () => {
    if (stopped) return;
    stopped = true; clear(); socket?.close(); callbacks.failed();
  };
  const watchAcknowledgement = () => {
    clearTimeout(acknowledgement);
    const oldest = pending.values().next().value;
    if (oldest !== undefined) acknowledgement = setTimeout(fail, Math.max(0, oldest + friendLimits.reconnectMs - Date.now()));
  };
  const lose = (connection: WebSocket, code = 1006) => {
    if (stopped || connection !== socket) return;
    socket = null; connection.close(); clearInterval(heartbeat); heartbeat = undefined;
    clearTimeout(acknowledgement); pending.clear();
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
          if (snapshot.type !== 'snapshot' || snapshot.version !== FRIEND_PROTOCOL_VERSION || snapshot.abandoned) { fail(); return; }
          if (snapshot.phase === 'expired') {
            if (!snapshot.joined && snapshot.serverAt >= snapshot.invitationExpiresAt && callbacks.expired) {
              stopped = true; clear(); socket?.close(); callbacks.expired(snapshot);
            } else fail();
            return;
          }
          const restored = restoring;
          connected = true; restoring = false; clearTimeout(deadline); clearTimeout(retry);
          for (const sequence of pending.keys()) if (sequence <= snapshot.acknowledged) pending.delete(sequence);
          watchAcknowledgement();
          if (heartbeat === undefined) {
          pongAt = Date.now();
          heartbeat = setInterval(() => {
            if (Date.now() - pongAt >= friendLimits.reconnectMs) lose(connection);
            else if (connection.readyState === 1) connection.send('ping');
          }, 4000);
          }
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
      try {
        if (pending.size >= 128) { fail(); return false; }
        socket.send(JSON.stringify(message)); pending.set(message.sequence, Date.now()); watchAcknowledgement(); return true;
      } catch { lose(socket!); return false; }
    },
    close() { stopped = true; clear(); socket?.close(); socket = null; },
  };
}
