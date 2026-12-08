/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { NormalizedMessage, OutgoingMessage, SendResult } from '@nexus/shared';
import { randomUUID } from 'node:crypto';
import type { RealtimeService } from 'src/modules/realtime/realtime.service';
import type { ChannelAdapter } from './channel-adapter';

/* -------------------------------------------------------------------------- */
/*                                  Adapter                                   */
/* -------------------------------------------------------------------------- */

export interface WebChatPayload {
  publicKey: string;
  visitorId: string;
  name?: string;
  text: string;
}

/** Widget du site : les messages arrivent par l'API publique /widget et repartent en temps réel. */
export class WebChatAdapter implements ChannelAdapter {
  readonly channel = 'WEB_CHAT' as const;

  constructor(private readonly realtime: RealtimeService) {}

  connect() {
    return Promise.resolve();
  }

  verifyWebhook() {
    return Promise.resolve(true); // la clé publique est vérifiée par le contrôleur du widget
  }

  normalizeWebhook(payload: unknown): Promise<NormalizedMessage[]> {
    const p = payload as WebChatPayload;
    return Promise.resolve([
      {
        channel: 'WEB_CHAT',
        externalAccountId: p.publicKey,
        externalMessageId: randomUUID(),
        externalContactId: p.visitorId,
        contactName: p.name,
        text: p.text,
        sentAt: new Date().toISOString(),
      },
    ]);
  }

  sendMessage(msg: OutgoingMessage): Promise<SendResult> {
    const id = randomUUID();
    this.realtime.toUser(`visitor:${msg.recipientExternalId}`, 'widget.message', {
      id,
      text: msg.text,
    });
    return Promise.resolve({ ok: true, externalMessageId: id });
  }

  disconnect() {
    return Promise.resolve();
  }
}
