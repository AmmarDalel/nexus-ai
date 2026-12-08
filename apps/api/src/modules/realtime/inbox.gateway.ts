/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { type OnGatewayConnection, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { REALTIME_NAMESPACE } from '@nexus/shared';
import type { Namespace, Socket } from 'socket.io';
import type { AccessTokenPayload } from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                  Gateway                                   */
/* -------------------------------------------------------------------------- */

export const tenantRoom = (tenantId: string) => `tenant:${tenantId}`;
export const userRoom = (userId: string) => `user:${userId}`;

/**
 * Inbox temps réel (Socket.IO, exigé par les spécifications) : chaque socket rejoint la room
 * de son tenant et sa room personnelle. Les notifications passent par le même canal.
 */
@WebSocketGateway({ namespace: REALTIME_NAMESPACE, cors: { origin: true, credentials: true } })
export class InboxGateway implements OnGatewayConnection {
  private readonly logger = new Logger(InboxGateway.name);
  @WebSocketServer() server!: Namespace;

  constructor(
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async handleConnection(socket: Socket) {
    try {
      const token = String((socket.handshake.auth as { token?: string } | undefined)?.token ?? '');
      const p = await this.jwt.verifyAsync<AccessTokenPayload>(token, {
        secret: this.config.getOrThrow<string>('auth.jwtAccessSecret'),
      });
      await socket.join([tenantRoom(p.tid), userRoom(p.sub)]);
    } catch {
      this.logger.debug('Connexion temps réel refusée (jeton invalide)');
      socket.disconnect(true);
    }
  }
}
