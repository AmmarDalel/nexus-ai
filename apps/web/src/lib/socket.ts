/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { io, type Socket } from 'socket.io-client';
import { REALTIME_NAMESPACE } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    Lib                                     */
/* -------------------------------------------------------------------------- */

let socket: Socket | null = null;

/** Socket.IO client for the /inbox namespace. */
export function getSocket(): Socket {
  socket ??= io(REALTIME_NAMESPACE, {
    path: '/socket.io',
    transports: ['websocket']
  });
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
