/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { REALTIME_EVENTS } from '@nexus/shared';
import type { Job } from 'bullmq';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import type { AiReplyJob } from 'src/modules/messages/processors/inbound.processor';
import { MessagesService } from 'src/modules/messages/services/messages.service';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { type ConversationHandoffEvent, DOMAIN_EVENTS } from 'src/utils/constants/events.constant';
import { QUEUES } from 'src/utils/constants/queues.constant';
import { ReplyGraphService } from '../services/reply-graph.service';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

/** Réponse IA à un message entrant : répondre, proposer au Copilot ou transférer à un humain. */
@Processor(QUEUES.AI_REPLY, { concurrency: 5 })
export class AiReplyProcessor extends WorkerHost {
  private readonly logger = new Logger(AiReplyProcessor.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly graph: ReplyGraphService,
    private readonly messages: MessagesService,
    private readonly realtime: RealtimeService,
    private readonly events: EventEmitter2,
  ) {
    super();
  }

  async process(job: Job<AiReplyJob>) {
    const { tenantId, conversationId, messageId } = job.data;
    const conversation = await this.db.conversation.findUnique({ where: { id: conversationId } });
    if (!conversation || conversation.aiMode === 'OFF' || conversation.status === 'RESOLVED')
      return;

    // Un message plus récent est arrivé : c'est son job qui répondra.
    const latest = await this.db.message.findFirst({
      where: { conversationId, senderType: 'CONTACT' },
      orderBy: { createdAt: 'desc' },
      select: { id: true },
    });
    if (latest?.id !== messageId) return;

    const assistant = await this.db.agentConfig.findUnique({ where: { tenantId } });
    if (!assistant) return;
    const rows = await this.db.message.findMany({
      where: { conversationId, isInternalNote: false, body: { not: null } },
      orderBy: { createdAt: 'desc' },
      take: 12,
    });
    const history = rows
      .reverse()
      .map((m) => ({
        role: m.senderType === 'CONTACT' ? ('customer' as const) : ('team' as const),
        content: m.body ?? '',
      }));

    try {
      const r = await this.graph.run({
        tenantId,
        conversationId,
        question: history.at(-1)?.content ?? '',
        history: history.slice(0, -1),
        assistant,
        autoReply: conversation.aiMode === 'AUTO' && assistant.autoReply,
      });
      if (r.decision === 'reply') {
        await this.messages.sendFromAi(tenantId, conversationId, r.answer, r.confidence);
      } else if (r.decision === 'suggest') {
        this.realtime.toTenant(tenantId, REALTIME_EVENTS.copilotSuggestion, {
          conversationId,
          draft: r.answer,
          confidence: r.confidence,
        });
      } else {
        await this.handoff(
          tenantId,
          conversationId,
          assistant.handoffMessage,
          conversation.aiMode === 'AUTO',
          r.reason,
        );
      }
    } catch (e) {
      // Fournisseur non configuré : inutile de réessayer, on passe la main à l'équipe.
      if (e instanceof AppException) {
        this.logger.warn(`IA indisponible pour ${conversationId} : ${e.message}`);
        await this.handoff(tenantId, conversationId, null, false, e.message);
        return;
      }
      throw e;
    }
  }

  private async handoff(
    tenantId: string,
    conversationId: string,
    message: string | null,
    notifyCustomer: boolean,
    reason: string,
  ) {
    await this.db.conversation.update({
      where: { id: conversationId },
      data: { aiMode: 'COPILOT', status: 'OPEN', priority: 'HIGH' },
    });
    if (notifyCustomer && message)
      await this.messages.sendFromAi(tenantId, conversationId, message, 1);
    const evt: ConversationHandoffEvent = { tenantId, conversationId, reason };
    this.events.emit(DOMAIN_EVENTS.CONVERSATION_HANDOFF, evt);
  }
}
