/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { REALTIME_EVENTS } from '@nexus/shared';
import type { Queue } from 'bullmq';
import { ConversationsService } from 'src/modules/conversations/services/conversations.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { DOMAIN_EVENTS } from 'src/utils/constants/events.constant';
import { QUEUES } from 'src/utils/constants/queues.constant';
import type { SenderType } from 'src/utils/enums';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { SendMessageBodyDto } from '../dto/requests/send-message.dto';
import type { MessageItemDto } from '../dto/responses/message.dto';
import { mapMessageToItemDto } from '../messages.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface OutboundJob {
  messageId: string;
}

@Injectable()
export class MessagesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly conversations: ConversationsService,
    private readonly realtime: RealtimeService,
    private readonly events: EventEmitter2,
    @InjectQueue(QUEUES.OUTBOUND) private readonly outbound: Queue<OutboundJob>,
  ) {}

  async findAll(user: AuthUser, conversationId: string): Promise<MessageItemDto[]> {
    await this.conversations.findOne(user, conversationId); // contrôle du périmètre
    const rows = await this.db.message.findMany({
      where: { tenantId: user.tenantId, conversationId },
      orderBy: { createdAt: 'asc' },
      take: 500,
    });
    const ids = [...new Set(rows.map((r) => r.senderUserId).filter((x): x is string => !!x))];
    const authors = new Map(
      (
        await this.db.user.findMany({
          where: { id: { in: ids } },
          select: { id: true, name: true },
        })
      ).map((a) => [a.id, a.name]),
    );
    return rows.map((r) =>
      mapMessageToItemDto(r, r.senderUserId ? (authors.get(r.senderUserId) ?? null) : null),
    );
  }

  /** Réponse d'un membre de l'équipe (ou note interne, jamais envoyée au client). */
  async sendFromAgent(
    user: AuthUser,
    conversationId: string,
    dto: SendMessageBodyDto,
  ): Promise<MessageItemDto> {
    const conv = await this.conversations.findOne(user, conversationId);
    const msg = await this.createOutgoing(user.tenantId, conversationId, 'AGENT', dto.body, {
      senderUserId: user.userId,
      isInternalNote: !!dto.isInternalNote,
    });
    if (!dto.isInternalNote && !conv.firstResponseAt) {
      await this.db.conversation.update({
        where: { id: conversationId },
        data: { firstResponseAt: new Date() },
      });
    }
    return msg;
  }

  /** Réponse automatique de l'assistant IA. */
  sendFromAi(
    tenantId: string,
    conversationId: string,
    body: string,
    confidence: number,
  ): Promise<MessageItemDto> {
    return this.createOutgoing(tenantId, conversationId, 'AI', body, { aiConfidence: confidence });
  }

  private async createOutgoing(
    tenantId: string,
    conversationId: string,
    senderType: SenderType,
    body: string,
    extra: { senderUserId?: string; isInternalNote?: boolean; aiConfidence?: number },
  ): Promise<MessageItemDto> {
    const internal = !!extra.isInternalNote;
    const msg = await this.db.message.create({
      data: {
        tenantId,
        conversationId,
        senderType,
        body,
        status: internal ? 'SENT' : 'QUEUED',
        ...extra,
      },
    });
    await this.db.conversation.update({
      where: { id: conversationId },
      data: { lastMessageAt: new Date() },
    });
    if (!internal) {
      await this.outbound.add('send', { messageId: msg.id }, { jobId: `out-${msg.id}` });
      this.events.emit(DOMAIN_EVENTS.MESSAGE_SENT, { tenantId, conversationId, messageId: msg.id });
    }
    this.realtime.toTenant(tenantId, REALTIME_EVENTS.messageCreated, {
      conversationId,
      messageId: msg.id,
    });
    return mapMessageToItemDto(msg);
  }
}
