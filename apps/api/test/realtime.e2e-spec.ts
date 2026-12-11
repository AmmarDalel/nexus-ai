import type { AddressInfo } from 'node:net';
import { REALTIME_NAMESPACE, type RealtimeConnectErrorData } from '@nexus/shared';
import { io, type Socket } from 'socket.io-client';
import { ERRORS } from 'src/utils/constants/errors.constant';
import {
  bearer,
  dataOf,
  type E2eApp,
  newIp,
  PASSWORD,
  startE2eApp,
  tokenFrom,
} from './support/e2e';

/* -------------------------------------------------------------------------- */
/*                                  Harness                                   */
/* -------------------------------------------------------------------------- */

let e2e: E2eApp;
let url: string;
const sockets: Socket[] = [];

function connect(token?: string): Socket {
  const socket = io(url, {
    auth: token ? { token } : {},
    transports: ['websocket'],
    reconnection: false,
    forceNew: true,
  });
  sockets.push(socket);
  return socket;
}

/** Resolves on connection, rejects with the API error code of a refused handshake. */
const connected = (socket: Socket) =>
  new Promise<void>((resolve, reject) => {
    socket.once('connect', () => resolve());
    socket.once('connect_error', (err: Error & { data?: RealtimeConnectErrorData }) =>
      reject(new Error(String(err.data?.code ?? err.message))),
    );
  });

const disconnected = (socket: Socket) =>
  new Promise<string>((resolve) => socket.once('disconnect', (reason) => resolve(reason)));

beforeAll(async () => {
  e2e = await startE2eApp();
  await e2e.app.listen(0, '127.0.0.1');
  const { port } = e2e.app.getHttpServer().address() as AddressInfo;
  url = `http://127.0.0.1:${port}${REALTIME_NAMESPACE}`;
});

afterAll(async () => {
  sockets.forEach((s) => s.disconnect());
  await e2e.app.close();
});

/** Signs up and verifies a workspace Owner, returns an access token. */
async function signedInOwner(): Promise<string> {
  const ip = newIp();
  const email = 'nadia@studio-orion.fr';
  await e2e.call(ip).post('/api/auth/sign-up').send({
    name: 'Nadia Benali',
    email,
    password: PASSWORD,
    workspaceName: 'Studio Orion',
    teamSize: 'SIZE_1_10',
    sector: 'SAAS',
  });
  const res = await e2e
    .call(ip)
    .post('/api/auth/verify-email')
    .send({ token: tokenFrom(e2e.lastMail(email, 'verifyEmail')) });
  return dataOf(res).accessToken as string;
}

/* -------------------------------------------------------------------------- */
/*                                   Specs                                    */
/* -------------------------------------------------------------------------- */

describe('Realtime (e2e)', () => {
  let accessToken: string;

  beforeAll(async () => {
    accessToken = await signedInOwner();
  });

  it('refuses a handshake without token', async () => {
    await expect(connected(connect())).rejects.toThrow(String(ERRORS.nest.unauthorized.code));
  });

  it('refuses a forged token', async () => {
    await expect(connected(connect('not.a.jwt'))).rejects.toThrow(
      String(ERRORS.nest.unauthorized.code),
    );
  });

  it('accepts a member with a valid access token', async () => {
    await expect(connected(connect(accessToken))).resolves.toBeUndefined();
  });

  it('closes the connection as soon as the session is revoked', async () => {
    const socket = connect(accessToken);
    await connected(socket);

    const closing = disconnected(socket);
    const res = await e2e
      .call(newIp())
      .post('/api/auth/sign-out-all')
      .set('Authorization', bearer(accessToken));
    expect(res.status).toBe(200);
    await expect(closing).resolves.toBe('io server disconnect');

    // Reconnecting with the same token is refused: its session is gone.
    await expect(connected(connect(accessToken))).rejects.toThrow(
      String(ERRORS.nest.unauthorized.code),
    );
  });
});
