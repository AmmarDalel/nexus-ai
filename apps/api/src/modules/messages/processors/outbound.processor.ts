/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { WHATSAPP_SERVICE_WINDOW_HOURS } from '@nexus/shared';
import type { Job } from 'bullmq';
import { ChannelRegistry } from 'src/modules/channels/services/channel.registry';
import { ChannelsService } from 'src/modules/channels/services/channels.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { QUEUES } from 'src/utils/constants/queues.constant';
import type { OutboundJob } from '../services/messages.service';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

/** Envoi vers le canal + suivi du statut ; les échecs sont retentés par BullMQ (backoff exponentiel). */
@Processor(QUEUES.OUTBOUND, { concurrency: 20 })
export class OutboundProcessor extends WorkerHost {
  private readonly logger = new Logger(OutboundProcessor.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly registry: ChannelRegistry,
    private readonly channels: ChannelsService,
  ) {
    super();
  }

  async process(job: Job<OutboundJob>) {
    const msg = await this.db.message.findUnique({
      where: { id: job.data.messageId },
      include: {
        conversation: { include: { connection: true, contact: { include: { identities: true } } } },
      },
    });
    if (!msg || msg.status !== 'QUEUED') return;
    const { conversation } = msg;
    const identity = conversation.contact.identities.find(
      (i) => i.channel === conversation.channel,
    );
    if (!identity) return this.fail(msg.id, 'Identité du contact introuvable sur ce canal');

    if (conversation.channel === 'WHATSAPP' && conversation.lastInboundAt) {
      const hours = (Date.now() - conversation.lastInboundAt.getTime()) / 36e5;
      if (hours > WHATSAPP_SERVICE_WINDOW_HOURS)
        return this.fail(msg.id, ERRORS.channel.whatsappWindowClosed.message);
    }

    const r = await this.registry
      .get(conversation.channel)
      .sendMessage(
        {
          channel: conversation.channel,
          externalAccountId: conversation.connection.externalAccountId,
          recipientExternalId: identity.externalId,
          text: msg.body ?? '',
        },
        this.channels.context(conversation.connection),
      );
    if (!r.ok) {
      if (job.attemptsMade + 1 >= (job.opts.attempts ?? 1))
        return this.fail(msg.id, r.error ?? 'Envoi impossible');
      throw new Error(r.error ?? 'Envoi impossible');
    }
    await this.db.message.update({
      where: { id: msg.id },
      data: { status: 'SENT', externalMessageId: r.externalMessageId },
    });
  }

  private async fail(id: string, error: string) {
    this.logger.warn(`Message ${id} non envoyé : ${error}`);
    await this.db.message.update({ where: { id }, data: { status: 'FAILED', error } });
  }
}
