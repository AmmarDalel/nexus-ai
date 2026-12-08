/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import type { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { Notification } from 'src/utils/types';
import type { NotificationDto } from '../dto/responses/notification.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const toDto = (n: Notification): NotificationDto => ({
  id: n.id,
  type: n.type,
  title: n.title,
  body: n.body,
  link: n.link,
  readAt: n.readAt?.toISOString() ?? null,
  createdAt: n.createdAt.toISOString(),
});

export interface NotifyInput {
  type: string;
  title: string;
  body?: string;
  link?: string;
}

/** Notifications persistées puis poussées en temps réel (même canal Socket.IO que l'Inbox). */
@Injectable()
export class NotificationsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly realtime: RealtimeService,
  ) {}

  async notify(tenantId: string, userIds: string[], input: NotifyInput): Promise<void> {
    for (const userId of new Set(userIds)) {
      const n = await this.db.notification.create({ data: { tenantId, userId, ...input } });
      this.realtime.toUser(userId, 'notification.created', toDto(n));
    }
  }

  async findAll(user: AuthUser, query: PaginationQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const where = { tenantId: user.tenantId, userId: user.userId };
    const [rows, total] = await this.db.$transaction([
      this.db.notification.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      this.db.notification.count({ where }),
    ]);
    return buildPaginatedResponse(rows.map(toDto), total, page, limit);
  }

  async markRead(user: AuthUser, id: string): Promise<void> {
    const { count } = await this.db.notification.updateMany({
      where: { id, userId: user.userId },
      data: { readAt: new Date() },
    });
    if (count === 0) throw new AppException(ERRORS.notification.notificationNotFound);
  }

  async markAllRead(user: AuthUser): Promise<void> {
    await this.db.notification.updateMany({
      where: { tenantId: user.tenantId, userId: user.userId, readAt: null },
      data: { readAt: new Date() },
    });
  }
}
