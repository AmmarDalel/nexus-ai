/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { type NormalizedMessage, REALTIME_EVENTS } from '@nexus/shared';
import type { Job, Queue } from 'bullmq';
import { ChannelRegistry } from 'src/modules/channels/services/channel.registry';
import { ChannelsService } from 'src/modules/channels/services/channels.service';
import type { InboundJob } from 'src/modules/channels/services/inbound-queue.service';
import { ContactsService } from 'src/modules/contacts/services/contacts.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { RedisService } from 'src/modules/redis/redis.service';
import { DOMAIN_EVENTS, type MessageReceivedEvent } from 'src/utils/constants/events.constant';
import { QUEUES } from 'src/utils/constants/queues.constant';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

export interface AiReplyJob {
  tenantId: string;
  conversationId: string;
  messageId: string;
}

/**
 * Flux entrant : normaliser → tenant (par le compte externe) → contact → conversation → message → IA.
 * Idempotent : un message déjà reçu (même externalMessageId) est ignoré.
 */
@Processor(QUEUES.INBOUND, { concurrency: 10 })
export class InboundProcessor extends WorkerHost {
  private readonly logger = new Logger(InboundProcessor.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
    private readonly registry: ChannelRegistry,
    private readonly channels: ChannelsService,
    private readonly contacts: ContactsService,
    private readonly realtime: RealtimeService,
    private readonly events: EventEmitter2,
    @InjectQueue(QUEUES.AI_REPLY) private readonly aiQueue: Queue<AiReplyJob>,
  ) {
    super();
  }

  async process(job: Job<InboundJob>) {
    const messages = await this.registry.get(job.data.channel).normalizeWebhook(job.data.payload);
    for (const m of messages) {
      // Verrou par contact : deux messages rapprochés ne créent pas deux conversations.
      const done = await this.redis.withLock(
        `inbound:${m.channel}:${m.externalContactId}`,
        10_000,
        () => this.handle(m),
      );
      if (done === null) throw new Error('Contact verrouillé, nouvelle tentative'); // BullMQ retente avec backoff
    }
  }

  private async handle(m: NormalizedMessage): Promise<true> {
    const connection = await this.channels.findByExternal(m.channel, m.externalAccountId);
    if (!connection || connection.status === 'DISCONNECTED') {
      this.logger.warn(`Aucune connexion active pour ${m.channel}/${m.externalAccountId}`);
      return true;
    }
    const tenantId = connection.tenantId;
    if (
      await this.db.message.findFirst({
        where: { tenantId, externalMessageId: m.externalMessageId },
        select: { id: true },
      })
    )
      return true;

    const contact = await this.contacts.resolve(tenantId, m);
    let conversation = await this.db.conversation.findFirst({
      where: {
        tenantId,
        contactId: contact.id,
        channelConnectionId: connection.id,
        status: { not: 'RESOLVED' },
      },
      orderBy: { lastMessageAt: 'desc' },
    });
    const isNewConversation = !conversation;
    if (!conversation) {
      const agent = await this.db.agentConfig.findUnique({
        where: { tenantId },
        select: { autoReply: true },
      });
      conversation = await this.db.conversation.create({
        data: {
          tenantId,
          contactId: contact.id,
          channelConnectionId: connection.id,
          channel: m.channel,
          aiMode: agent?.autoReply === false ? 'COPILOT' : 'AUTO',
        },
      });
    }

    const message = await this.db.message.create({
      data: {
        tenantId,
        conversationId: conversation.id,
        senderType: 'CONTACT',
        body: m.text ?? null,
        externalMessageId: m.externalMessageId,
        createdAt: new Date(m.sentAt),
      },
    });
    const now = new Date();
    await this.db.conversation.update({
      where: { id: conversation.id },
      data: {
        lastMessageAt: now,
        lastInboundAt: now,
        ...(conversation.status === 'PENDING' ? { status: 'OPEN' } : {}),
      },
    });

    this.realtime.toTenant(tenantId, REALTIME_EVENTS.messageCreated, {
      conversationId: conversation.id,
      messageId: message.id,
    });
    const evt: MessageReceivedEvent = {
      tenantId,
      conversationId: conversation.id,
      messageId: message.id,
      channel: m.channel,
      isNewConversation,
    };
    this.events.emit(DOMAIN_EVENTS.MESSAGE_RECEIVED, evt);
    if (isNewConversation) this.events.emit(DOMAIN_EVENTS.CONVERSATION_CREATED, evt);

    if (conversation.aiMode !== 'OFF') {
      // Délai court : regroupe les messages envoyés en rafale avant de répondre.
      await this.aiQueue.add(
        'reply',
        { tenantId, conversationId: conversation.id, messageId: message.id },
        { delay: 1_500, jobId: `ai-${message.id}` },
      );
    }
    return true;
  }
}
