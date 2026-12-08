/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { Queue } from 'bullmq';
import { DatabaseService } from 'src/modules/database/database.service';
import {
  type ConversationResolvedEvent,
  DOMAIN_EVENTS,
  type MessageReceivedEvent,
} from 'src/utils/constants/events.constant';
import { QUEUES } from 'src/utils/constants/queues.constant';

/* -------------------------------------------------------------------------- */
/*                                  Listener                                  */
/* -------------------------------------------------------------------------- */

export interface AutomationJob {
  workflowId: string;
  tenantId: string;
  conversationId: string;
  messageId?: string;
  isNewConversation?: boolean;
}

/** Transforme les événements de domaine en exécutions d'automatisations (file « automations »). */
@Injectable()
export class AutomationDispatcherListener {
  private readonly logger = new Logger(AutomationDispatcherListener.name);

  constructor(
    private readonly db: DatabaseService,
    @InjectQueue(QUEUES.AUTOMATION) private readonly queue: Queue<AutomationJob>,
  ) {}

  @OnEvent(DOMAIN_EVENTS.CONVERSATION_CREATED, { async: true })
  onCreated(e: MessageReceivedEvent) {
    return this.dispatch('conversation.created', e.tenantId, {
      conversationId: e.conversationId,
      messageId: e.messageId,
      isNewConversation: true,
    });
  }

  @OnEvent(DOMAIN_EVENTS.MESSAGE_RECEIVED, { async: true })
  onMessage(e: MessageReceivedEvent) {
    return this.dispatch('message.received', e.tenantId, {
      conversationId: e.conversationId,
      messageId: e.messageId,
      isNewConversation: e.isNewConversation,
    });
  }

  @OnEvent(DOMAIN_EVENTS.CONVERSATION_RESOLVED, { async: true })
  onResolved(e: ConversationResolvedEvent) {
    return this.dispatch('conversation.resolved', e.tenantId, { conversationId: e.conversationId });
  }

  private async dispatch(
    trigger: string,
    tenantId: string,
    ctx: Omit<AutomationJob, 'workflowId' | 'tenantId'>,
  ) {
    try {
      const workflows = await this.db.workflow.findMany({
        where: { tenantId, trigger, enabled: true },
        select: { id: true },
      });
      await this.queue.addBulk(
        workflows.map((w) => ({ name: trigger, data: { workflowId: w.id, tenantId, ...ctx } })),
      );
    } catch (e) {
      this.logger.warn(`Automatisations non déclenchées (${trigger}) : ${(e as Error).message}`);
    }
  }
}
