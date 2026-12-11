/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';

/* -------------------------------------------------------------------------- */
/*                                  Adapter                                   */
/* -------------------------------------------------------------------------- */

/**
 * Socket.IO server options that depend on the configuration (gateway decorators are static).
 * Authentication travels in the handshake payload, never in cookies: no credentials needed.
 */
export class RealtimeIoAdapter extends IoAdapter {
  constructor(
    app: INestApplicationContext,
    private readonly corsOrigins: string[],
  ) {
    super(app);
  }

  override createIOServer(port: number, options?: ServerOptions): Server {
    return super.createIOServer(port, {
      ...options,
      cors: { origin: this.corsOrigins, credentials: false },
      // Clients only listen: small frames are enough and bound the memory per message.
      maxHttpBufferSize: 64 * 1024,
    }) as Server;
  }
}
