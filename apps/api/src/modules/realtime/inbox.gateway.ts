/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpException, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  type OnGatewayConnection,
  type OnGatewayInit,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import {
  REALTIME_NAMESPACE,
  type RealtimeConnectErrorData,
  type RealtimeHandshakeAuth,
} from '@nexus/shared';
import type { Namespace, Socket } from 'socket.io';
import { AppException } from 'src/common/exceptions/app.exception';
import { AccessTokenService } from 'src/modules/auth/services/access-token.service';
import { WorkspaceSessionService } from 'src/modules/auth/services/workspace-session.service';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { DOMAIN_EVENTS, type SessionAccessChangedEvent } from 'src/utils/constants/events.constant';
import type { WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { REALTIME_ROOMS } from './realtime.rooms';

/* -------------------------------------------------------------------------- */
/*                                  Gateway                                   */
/* -------------------------------------------------------------------------- */

interface SocketData {
  auth: WorkspaceAuth;
  /** Access token expiry, in ms since epoch. */
  expiresAt: number;
}

type AuthenticatedSocket = Socket<object, object, object, SocketData>;

/**
 * Real time (Socket.IO, required by the specifications instead of SSE). Each connection is
 * checked like an HTTP request (token, live session, active member, open workspace), joins the
 * rooms of its workspace, membership and session, and lives no longer than its access token.
 *
 * Security: the global HTTP guards (AuthGuard, PermissionsGuard) do not run on sockets. The
 * handshake authenticates the connection, but a future @SubscribeMessage handler must check the
 * permission itself (can(socket.data.auth.role, '…')) and scope every query to
 * socket.data.auth.workspaceId, exactly like a protected HTTP route.
 */
@WebSocketGateway({ namespace: REALTIME_NAMESPACE })
export class InboxGateway implements OnGatewayInit, OnGatewayConnection {
  private readonly logger = new Logger(InboxGateway.name);

  @WebSocketServer()
  private readonly namespace: Namespace;

  constructor(
    private readonly tokens: AccessTokenService,
    private readonly sessions: WorkspaceSessionService,
  ) {}

  afterInit(namespace: Namespace) {
    // Middleware: a refused handshake never reaches handleConnection.
    namespace.use((socket, next) => {
      this.authenticate(socket as AuthenticatedSocket).then(
        () => next(),
        (error: unknown) => next(this.toConnectError(error)),
      );
    });
  }

  handleConnection(socket: AuthenticatedSocket) {
    const { auth, expiresAt } = socket.data;
    void socket.join([
      REALTIME_ROOMS.workspace(auth.workspaceId),
      REALTIME_ROOMS.member(auth.memberId),
      REALTIME_ROOMS.session(auth.sessionFamilyId),
    ]);

    // The client reconnects with a fresh token: access is re-checked at least every token TTL.
    const timer = setTimeout(() => socket.disconnect(true), Math.max(expiresAt - Date.now(), 0));
    socket.once('disconnect', () => clearTimeout(timer));
  }

  /** Revoked session or changed access (suspension, role): close now, reconnection re-checks. */
  @OnEvent(DOMAIN_EVENTS.SESSION_ACCESS_CHANGED)
  onSessionAccessChanged({ familyIds }: SessionAccessChangedEvent) {
    // Local sockets only; with several API instances, a Redis adapter makes this cluster-wide.
    this.namespace.in(familyIds.map(REALTIME_ROOMS.session)).disconnectSockets(true);
  }

  private async authenticate(socket: AuthenticatedSocket): Promise<void> {
    const { token } = (socket.handshake.auth ?? {}) as Partial<RealtimeHandshakeAuth>;
    if (typeof token !== 'string' || !token) throw new AppException(ERRORS.nest.unauthorized);

    const payload = await this.tokens.verifyWorkspace(token);
    if (!payload) throw new AppException(ERRORS.nest.unauthorized);

    socket.data.auth = await this.sessions.resolveAccess(payload);
    socket.data.expiresAt = payload.exp * 1000;
  }

  /** Same codes as the HTTP API, in err.data of the client's connect_error. */
  private toConnectError(error: unknown): Error {
    let code: number = ERRORS.nest.unexpectedError.code;
    let message: string = ERRORS.nest.unexpectedError.message;
    const response = error instanceof HttpException ? error.getResponse() : null;
    if (response && typeof response === 'object' && 'code' in response) {
      code = Number(response.code);
      message = String((response as { message?: unknown }).message);
    } else {
      this.logger.error('Realtime handshake failed', error instanceof Error ? error.stack : error);
    }
    const data: RealtimeConnectErrorData = { code };
    return Object.assign(new Error(message), { data });
  }
}
