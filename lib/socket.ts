'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';

const SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3001';

let sharedSocket: Socket | null = null;

/** One socket per browser tab, reused across every page that needs it. */
function getSocket(): Socket {
  if (!sharedSocket) {
    // Deliberately NOT locking this to ['websocket']. Plenty of real
    // networks, proxies, browser extensions and corporate firewalls block
    // raw WebSocket upgrades, and when they do a websocket-only client
    // fails silently — the page just sits on "Connecting…" with nothing
    // in the console. Socket.IO's default is to open over HTTP polling
    // (which almost always gets through) and transparently upgrade to
    // WebSocket when it can, so a blocked upgrade degrades to a slightly
    // chattier connection instead of no connection at all.
    sharedSocket = io(SERVER_URL, { autoConnect: true });
  }
  return sharedSocket;
}

export function useSocket() {
  const socketRef = useRef<Socket>(getSocket());
  const [connected, setConnected] = useState(socketRef.current.connected);

  useEffect(() => {
    const socket = socketRef.current;
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    if (!socket.connected) socket.connect();
    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      // Deliberately not disconnecting here — navigating between /tv and /play
      // during dev shouldn't tear down the room's only connection.
    };
  }, []);

  return { socket: socketRef.current, connected };
}
