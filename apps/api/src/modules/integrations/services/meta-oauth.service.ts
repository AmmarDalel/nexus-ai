/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Channel } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import type { ChannelDto } from 'src/modules/channels/dto/responses/channel.dto';
import { ChannelsService } from 'src/modules/channels/services/channels.service';
import { RedisService } from 'src/modules/redis/redis.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { randomToken } from 'src/utils/helpers/crypto.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const SCOPES = [
  'pages_show_list',
  'pages_messaging',
  'instagram_basic',
  'instagram_manage_messages',
  'whatsapp_business_messaging',
];

interface MetaPage {
  id: string;
  name: string;
  access_token: string;
  instagram_business_account?: { id: string; username: string };
}

/** Connexion OAuth Meta (Facebook Login for Business) pour Instagram et Messenger. */
@Injectable()
export class MetaOAuthService {
  constructor(
    private readonly config: ConfigService,
    private readonly redis: RedisService,
    private readonly channels: ChannelsService,
  ) {}

  private get version() {
    return this.config.getOrThrow<string>('meta.graphVersion');
  }

  private get redirectUri() {
    return `${this.config.getOrThrow<string>('app.webAppUrl')}/settings/channels/meta/callback`;
  }

  async authorizeUrl(user: AuthUser, channel: Channel) {
    const state = randomToken(16);
    await this.redis.client.set(
      `oauth:meta:${state}`,
      JSON.stringify({ tenantId: user.tenantId, userId: user.userId, channel }),
      'EX',
      600,
    );
    const q = new URLSearchParams({
      client_id: this.config.get<string>('meta.appId') ?? '',
      redirect_uri: this.redirectUri,
      state,
      scope: SCOPES.join(','),
      response_type: 'code',
    });
    return { url: `https://www.facebook.com/${this.version}/dialog/oauth?${q.toString()}` };
  }

  async callback(user: AuthUser, code: string, state: string): Promise<ChannelDto[]> {
    const raw = await this.redis.client.getdel(`oauth:meta:${state}`);
    if (!raw) throw new AppException(ERRORS.channel.oauthStateExpired);
    const ctx = JSON.parse(raw) as { tenantId: string; userId: string; channel: Channel };
    if (ctx.tenantId !== user.tenantId) throw new AppException(ERRORS.channel.oauthStateExpired);

    const q = new URLSearchParams({
      client_id: this.config.get<string>('meta.appId') ?? '',
      client_secret: this.config.get<string>('meta.appSecret') ?? '',
      redirect_uri: this.redirectUri,
      code,
    });
    const token = (await (
      await fetch(`https://graph.facebook.com/${this.version}/oauth/access_token?${q.toString()}`)
    ).json()) as { access_token?: string };
    if (!token.access_token) throw new AppException(ERRORS.channel.oauthDenied);

    const fields = 'id,name,access_token,instagram_business_account{id,username}';
    const pages = (await (
      await fetch(
        `https://graph.facebook.com/${this.version}/me/accounts?fields=${fields}&access_token=${token.access_token}`,
      )
    ).json()) as { data?: MetaPage[] };

    const connected: ChannelDto[] = [];
    for (const page of pages.data ?? []) {
      const ig = page.instagram_business_account;
      if (ctx.channel === 'INSTAGRAM' && ig) {
        connected.push(
          await this.channels.connect(
            ctx.tenantId,
            {
              channel: 'INSTAGRAM',
              externalAccountId: ig.id,
              displayName: `@${ig.username}`,
              credentials: { accessToken: page.access_token },
            },
            ctx.userId,
          ),
        );
      } else if (ctx.channel === 'MESSENGER') {
        connected.push(
          await this.channels.connect(
            ctx.tenantId,
            {
              channel: 'MESSENGER',
              externalAccountId: page.id,
              displayName: page.name,
              credentials: { accessToken: page.access_token },
            },
            ctx.userId,
          ),
        );
      }
    }
    return connected;
  }
}
