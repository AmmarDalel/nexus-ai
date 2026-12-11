/**
 * Socket.IO: single namespace.
 * Each module declares its events and their payloads here, shared by the API and the apps.
 */
export const REALTIME_NAMESPACE = '/inbox';
export const REALTIME_EVENTS = {} as const;

/**
 * Handshake: `io(url + REALTIME_NAMESPACE, { auth: (cb) => cb({ token }) })`, with the current
 * access token. The server closes the connection when that token expires or its session is
 * revoked; the client then reconnects with a fresh token (the auth callback runs on each attempt).
 */
export interface RealtimeHandshakeAuth {
  token: string;
}

/** `connect_error` payload (err.data) when the handshake is refused: an API error code. */
export interface RealtimeConnectErrorData {
  code: number;
}
