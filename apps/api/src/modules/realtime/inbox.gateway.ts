/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Logger } from '@nestjs/common';
import {
  type OnGatewayConnection,
  type OnGatewayDisconnect,
  WebSocketGateway,
} from '@nestjs/websockets';
import { REALTIME_NAMESPACE } from '@nexus/shared';
import type { Socket } from 'socket.io';

/* -------------------------------------------------------------------------- */
/*                                  Gateway                                   */
/* -------------------------------------------------------------------------- */

/** Real time (Socket.IO, required by the specifications instead of SSE). */
@WebSocketGateway({ namespace: REALTIME_NAMESPACE, cors: { origin: true } })
export class InboxGateway implements OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(InboxGateway.name);

  handleConnection(socket: Socket) {
    this.logger.debug(`Socket connected: ${socket.id}`);
  }

  handleDisconnect(socket: Socket) {
    this.logger.debug(`Socket disconnected: ${socket.id}`);
  }
}
