/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { NormalizedMessage, OutgoingMessage, SendResult } from '@nexus/shared';
import type { Request } from 'express';
import type { AdapterContext, ChannelAdapter } from './channel-adapter';
import { verifyMetaSignature } from './meta-signature';

/* -------------------------------------------------------------------------- */
/*                                  Adapter                                   */
/* -------------------------------------------------------------------------- */

interface WaPayload {
  object?: string;
  entry?: Array<{
    changes?: Array<{
      value?: {
        metadata?: { phone_number_id: string };
        contacts?: Array<{ wa_id: string; profile?: { name?: string } }>;
        messages?: Array<{
          id: string;
          from: string;
          timestamp: string;
          type: string;
          text?: { body: string };
        }>;
      };
    }>;
  }>;
}

/** WhatsApp Cloud API. Hors fenêtre de 24 h, seul un template approuvé peut être envoyé. */
export class WhatsAppAdapter implements ChannelAdapter {
  readonly channel = 'WHATSAPP' as const;

  constructor(private readonly opts: { appSecret?: string; graphVersion: string }) {}

  connect() {
    // La connexion passe par l'Embedded Signup de Meta (module integrations).
    return Promise.resolve();
  }

  verifyWebhook(req: Request) {
    return Promise.resolve(verifyMetaSignature(req, this.opts.appSecret));
  }

  normalizeWebhook(payload: unknown): Promise<NormalizedMessage[]> {
    const p = payload as WaPayload;
    if (p.object !== 'whatsapp_business_account') return Promise.resolve([]);
    const out: NormalizedMessage[] = [];
    for (const change of (p.entry ?? []).flatMap((e) => e.changes ?? [])) {
      const v = change.value;
      if (!v?.metadata) continue;
      for (const m of v.messages ?? []) {
        out.push({
          channel: 'WHATSAPP',
          externalAccountId: v.metadata.phone_number_id,
          externalMessageId: m.id,
          externalContactId: m.from,
          contactName: v.contacts?.find((c) => c.wa_id === m.from)?.profile?.name,
          contactHandle: `+${m.from}`,
          text: m.type === 'text' ? m.text?.body : `[${m.type}]`,
          sentAt: new Date(Number(m.timestamp) * 1000).toISOString(),
        });
      }
    }
    return Promise.resolve(out);
  }

  async sendMessage(msg: OutgoingMessage, ctx: AdapterContext): Promise<SendResult> {
    const body = msg.template
      ? {
          messaging_product: 'whatsapp',
          to: msg.recipientExternalId,
          type: 'template',
          template: {
            name: msg.template.name,
            language: { code: msg.template.language },
            components: [
              {
                type: 'body',
                parameters: msg.template.params.map((text) => ({ type: 'text', text })),
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          to: msg.recipientExternalId,
          type: 'text',
          text: { body: msg.text },
        };
    const res = await fetch(
      `https://graph.facebook.com/${this.opts.graphVersion}/${ctx.connection.externalAccountId}/messages`,
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${ctx.credentials.accessToken ?? ''}`,
        },
        body: JSON.stringify(body),
      },
    );
    const json = (await res.json()) as {
      messages?: Array<{ id: string }>;
      error?: { message: string };
    };
    if (!res.ok || json.error)
      return { ok: false, error: json.error?.message ?? `HTTP ${res.status}` };
    return { ok: true, externalMessageId: json.messages?.[0]?.id };
  }

  disconnect() {
    return Promise.resolve();
  }
}
