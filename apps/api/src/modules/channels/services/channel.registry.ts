/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Channel } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { ChannelAdapter } from '../adapters/channel-adapter';
import { MetaMessagingAdapter } from '../adapters/meta-messaging.adapter';
import { WebChatAdapter } from '../adapters/web-chat.adapter';
import { WhatsAppAdapter } from '../adapters/whatsapp.adapter';

/* -------------------------------------------------------------------------- */
/*                                  Registry                                  */
/* -------------------------------------------------------------------------- */

@Injectable()
export class ChannelRegistry {
  private readonly adapters: Map<Channel, ChannelAdapter>;

  constructor(config: ConfigService, realtime: RealtimeService) {
    const meta = {
      appSecret: config.get<string>('meta.appSecret'),
      graphVersion: config.getOrThrow<string>('meta.graphVersion'),
    };
    const list: ChannelAdapter[] = [
      new MetaMessagingAdapter('INSTAGRAM', meta),
      new MetaMessagingAdapter('MESSENGER', meta),
      new WhatsAppAdapter(meta),
      new WebChatAdapter(realtime),
    ];
    this.adapters = new Map(list.map((a) => [a.channel, a]));
  }

  get(channel: Channel): ChannelAdapter {
    const a = this.adapters.get(channel);
    if (!a) throw new AppException(ERRORS.channel.unsupportedChannel);
    return a;
  }
}
