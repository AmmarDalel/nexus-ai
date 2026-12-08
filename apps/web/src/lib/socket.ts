/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { io, type Socket } from 'socket.io-client';
import { REALTIME_NAMESPACE } from '@nexus/shared';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Lib                                     */
/* -------------------------------------------------------------------------- */

let socket: Socket | null = null;

/** Socket.IO du namespace /inbox ; le jeton est relu à chaque reconnexion. */
export function getSocket(): Socket {
  socket ??= io(REALTIME_NAMESPACE, {
    path: '/socket.io',
    transports: ['websocket'],
    auth: (cb) => cb({ token: useStore.getState().getAuthAccessToken() })
  });
  return socket;
}

export function closeSocket() {
  socket?.disconnect();
  socket = null;
}
