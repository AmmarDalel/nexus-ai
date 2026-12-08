/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Logger } from '@nestjs/common';
import type {
  Channel,
  NormalizedAttachment,
  NormalizedMessage,
  OutgoingMessage,
  SendResult,
} from '@nexus/shared';
import type { Request } from 'express';
import type { AdapterContext, ChannelAdapter } from './channel-adapter';
import { verifyMetaSignature } from './meta-signature';

/* -------------------------------------------------------------------------- */
/*                                  Adapter                                   */
/* -------------------------------------------------------------------------- */

interface MessagingEvent {
  sender?: { id: string };
  timestamp?: number;
  message?: {
    mid: string;
    text?: string;
    is_echo?: boolean;
    attachments?: Array<{ type: string; payload?: { url?: string } }>;
  };
}
interface MetaPayload {
  object?: string;
  entry?: Array<{ id: string; messaging?: MessagingEvent[] }>;
}

const KINDS: Record<string, NormalizedAttachment['kind']> = {
  image: 'image',
  video: 'video',
  audio: 'audio',
};

/** Instagram Direct et Messenger partagent l'API Send de Meta. */
export class MetaMessagingAdapter implements ChannelAdapter {
  private readonly logger: Logger;

  constructor(
    readonly channel: Extract<Channel, 'INSTAGRAM' | 'MESSENGER'>,
    private readonly opts: { appSecret?: string; graphVersion: string },
  ) {
    this.logger = new Logger(`${channel}Adapter`);
  }

  async connect(ctx: AdapterContext) {
    await this.graph(`${ctx.connection.externalAccountId}/subscribed_apps`, ctx, {
      subscribed_fields: 'messages,messaging_postbacks',
    });
  }

  verifyWebhook(req: Request) {
    return Promise.resolve(verifyMetaSignature(req, this.opts.appSecret));
  }

  normalizeWebhook(payload: unknown): Promise<NormalizedMessage[]> {
    const p = payload as MetaPayload;
    if (p.object !== (this.channel === 'INSTAGRAM' ? 'instagram' : 'page'))
      return Promise.resolve([]);
    const out: NormalizedMessage[] = [];
    for (const entry of p.entry ?? []) {
      for (const ev of entry.messaging ?? []) {
        if (!ev.message || ev.message.is_echo || !ev.sender) continue;
        out.push({
          channel: this.channel,
          externalAccountId: entry.id,
          externalMessageId: ev.message.mid,
          externalContactId: ev.sender.id,
          text: ev.message.text,
          attachments: ev.message.attachments?.flatMap((a) =>
            a.payload?.url ? [{ kind: KINDS[a.type] ?? 'file', url: a.payload.url }] : [],
          ),
          sentAt: new Date(ev.timestamp ?? Date.now()).toISOString(),
        });
      }
    }
    return Promise.resolve(out);
  }

  async sendMessage(msg: OutgoingMessage, ctx: AdapterContext): Promise<SendResult> {
    try {
      const r = await this.graph<{ message_id?: string }>('me/messages', ctx, {
        recipient: { id: msg.recipientExternalId },
        messaging_type: 'RESPONSE',
        message: { text: msg.text },
      });
      return { ok: true, externalMessageId: r.message_id };
    } catch (e) {
      this.logger.warn(`Envoi échoué : ${(e as Error).message}`);
      return { ok: false, error: (e as Error).message };
    }
  }

  async disconnect(ctx: AdapterContext) {
    await this.graph(
      `${ctx.connection.externalAccountId}/subscribed_apps`,
      ctx,
      undefined,
      'DELETE',
    ).catch(() => undefined);
  }

  private async graph<T = unknown>(
    path: string,
    ctx: AdapterContext,
    body?: unknown,
    method = 'POST',
  ): Promise<T> {
    const url = `https://graph.facebook.com/${this.opts.graphVersion}/${path}?access_token=${encodeURIComponent(ctx.credentials.accessToken ?? '')}`;
    const res = await fetch(url, {
      method,
      headers: { 'content-type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await res.json()) as T & { error?: { message: string } };
    if (!res.ok || json.error) throw new Error(json.error?.message ?? `Graph API ${res.status}`);
    return json;
  }
}
