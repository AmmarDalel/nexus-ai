/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import type { Channel } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { CryptoService } from 'src/modules/crypto/crypto.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { randomToken } from 'src/utils/helpers/crypto.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { ChannelConnection } from 'src/utils/types';
import type { AdapterContext } from '../adapters/channel-adapter';
import { mapConnectionToChannelDto } from '../channels.mapper';
import type { ChannelDto } from '../dto/responses/channel.dto';
import { ChannelRegistry } from './channel.registry';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface ConnectChannelInput {
  channel: Channel;
  externalAccountId: string;
  displayName: string;
  credentials?: Record<string, string>;
}

@Injectable()
export class ChannelsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly crypto: CryptoService,
    private readonly registry: ChannelRegistry,
    private readonly audit: AuditService,
  ) {}

  async findAll(user: AuthUser): Promise<ChannelDto[]> {
    const rows = await this.db.channelConnection.findMany({
      where: { tenantId: user.tenantId },
      orderBy: { connectedAt: 'asc' },
    });
    return rows.map(mapConnectionToChannelDto);
  }

  /** Utilisé par l'intégration OAuth Meta et par la création du widget. Les jetons sont chiffrés. */
  async connect(
    tenantId: string,
    input: ConnectChannelInput,
    actorId?: string,
  ): Promise<ChannelDto> {
    const credentials = input.credentials ? this.crypto.encryptJson(input.credentials) : null;
    const connection = await this.db.channelConnection.upsert({
      where: {
        channel_externalAccountId: {
          channel: input.channel,
          externalAccountId: input.externalAccountId,
        },
      },
      update: {
        tenantId,
        displayName: input.displayName,
        status: 'CONNECTED',
        lastError: null,
        ...(credentials ? { credentials } : {}),
      },
      create: {
        tenantId,
        channel: input.channel,
        externalAccountId: input.externalAccountId,
        displayName: input.displayName,
        credentials,
      },
    });
    await this.registry.get(input.channel).connect(this.context(connection));
    await this.audit.log({
      tenantId,
      actorType: 'USER',
      actorId,
      action: 'channel.connected',
      target: connection.id,
      metadata: { channel: input.channel },
    });
    return mapConnectionToChannelDto(connection);
  }

  createWebChat(user: AuthUser, displayName?: string): Promise<ChannelDto> {
    return this.connect(
      user.tenantId,
      {
        channel: 'WEB_CHAT',
        externalAccountId: `wc_${randomToken(12)}`,
        displayName: displayName ?? 'Chat du site',
      },
      user.userId,
    );
  }

  async disconnect(user: AuthUser, id: string): Promise<void> {
    const c = await this.db.channelConnection.findFirst({ where: { id, tenantId: user.tenantId } });
    if (!c) throw new AppException(ERRORS.channel.channelNotFound);
    await this.registry.get(c.channel).disconnect(this.context(c));
    await this.db.channelConnection.update({
      where: { id },
      data: { status: 'DISCONNECTED', credentials: null },
    });
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'channel.disconnected',
      target: id,
    });
  }

  /** Le tenant d'un webhook est déduit du compte externe. */
  findByExternal(channel: Channel, externalAccountId: string) {
    return this.db.channelConnection.findUnique({
      where: { channel_externalAccountId: { channel, externalAccountId } },
    });
  }

  context(connection: ChannelConnection): AdapterContext {
    return {
      connection,
      credentials: connection.credentials
        ? this.crypto.decryptJson<Record<string, string>>(connection.credentials)
        : {},
    };
  }
}
