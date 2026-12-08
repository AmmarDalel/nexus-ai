/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { DatabaseService } from 'src/modules/database/database.service';
import {
  type ConversationAssignedEvent,
  type ConversationHandoffEvent,
  DOMAIN_EVENTS,
} from 'src/utils/constants/events.constant';
import { NotificationsService } from '../services/notifications.service';

/* -------------------------------------------------------------------------- */
/*                                  Listener                                  */
/* -------------------------------------------------------------------------- */

/** Fire-and-forget : une notification ratée ne fait jamais échouer l'action d'origine. */
@Injectable()
export class NotificationsListener {
  private readonly logger = new Logger(NotificationsListener.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly notifications: NotificationsService,
  ) {}

  @OnEvent(DOMAIN_EVENTS.CONVERSATION_ASSIGNED, { async: true })
  async onAssigned(e: ConversationAssignedEvent) {
    if (!e.membershipId) return;
    try {
      const m = await this.db.membership.findUnique({
        where: { id: e.membershipId },
        select: { userId: true },
      });
      if (!m || m.userId === e.assignedById) return;
      await this.notifications.notify(e.tenantId, [m.userId], {
        type: 'conversation.assigned',
        title: 'Nouvelle conversation affectée',
        link: `/inbox/${e.conversationId}`,
      });
    } catch (err) {
      this.logger.warn(`Notification d'affectation non envoyée : ${(err as Error).message}`);
    }
  }

  @OnEvent(DOMAIN_EVENTS.CONVERSATION_HANDOFF, { async: true })
  async onHandoff(e: ConversationHandoffEvent) {
    try {
      const leads = await this.db.membership.findMany({
        where: {
          tenantId: e.tenantId,
          status: 'ACTIVE',
          role: { in: ['OWNER', 'ADMIN', 'SUPERVISOR'] },
        },
        select: { userId: true },
      });
      await this.notifications.notify(
        e.tenantId,
        leads.map((l) => l.userId),
        {
          type: 'conversation.handoff',
          title: 'L’IA demande un humain',
          body: e.reason,
          link: `/inbox/${e.conversationId}`,
        },
      );
    } catch (err) {
      this.logger.warn(`Notification de transfert non envoyée : ${(err as Error).message}`);
    }
  }
}
