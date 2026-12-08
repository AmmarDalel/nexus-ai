/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/modules/database/database.service';
import { addDays } from 'src/utils/helpers/crypto.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { AnalyticsRangeQueryDto } from '../dto/requests/analytics.dto';
import type { WorkspaceAnalyticsDto } from '../dto/responses/analytics.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export function resolveRange(q: AnalyticsRangeQueryDto) {
  const to = q.to ? new Date(q.to) : new Date();
  const from = q.from ? new Date(q.from) : addDays(to, -30);
  return { from, to };
}

@Injectable()
export class WorkspaceAnalyticsService {
  constructor(private readonly db: DatabaseService) {}

  async overview(user: AuthUser, query: AnalyticsRangeQueryDto): Promise<WorkspaceAnalyticsDto> {
    const { from, to } = resolveRange(query);
    const tenantId = user.tenantId;
    const inRange = { tenantId, createdAt: { gte: from, lte: to } };

    const [
      byStatus,
      byChannel,
      received,
      sent,
      aiReplies,
      humanTouched,
      resolvedNoHuman,
      firstResponse,
    ] = await Promise.all([
      this.db.conversation.groupBy({ by: ['status'], where: inRange, _count: { _all: true } }),
      this.db.conversation.groupBy({ by: ['channel'], where: inRange, _count: { _all: true } }),
      this.db.message.count({ where: { ...inRange, senderType: 'CONTACT' } }),
      this.db.message.count({
        where: { ...inRange, senderType: { in: ['AGENT', 'AI'] }, isInternalNote: false },
      }),
      this.db.message.count({ where: { ...inRange, senderType: 'AI' } }),
      this.db.conversation.count({
        where: { ...inRange, messages: { some: { senderType: 'AGENT', isInternalNote: false } } },
      }),
      this.db.conversation.count({
        where: {
          ...inRange,
          status: 'RESOLVED',
          messages: { none: { senderType: 'AGENT', isInternalNote: false } },
        },
      }),
      this.db.$queryRaw<Array<{ avg: number | null }>>`
        SELECT AVG(EXTRACT(EPOCH FROM ("firstResponseAt" - "createdAt")))::float AS avg
        FROM conversations
        WHERE "tenantId" = ${tenantId} AND "createdAt" BETWEEN ${from} AND ${to} AND "firstResponseAt" IS NOT NULL`,
    ]);

    const count = (s: string) => byStatus.find((r) => r.status === s)?._count._all ?? 0;
    const total = byStatus.reduce((n, r) => n + r._count._all, 0);
    const resolved = count('RESOLVED');
    return {
      range: { from: from.toISOString(), to: to.toISOString() },
      conversations: { total, open: count('OPEN'), pending: count('PENDING'), resolved },
      messages: { received, sent },
      ai: {
        autoReplies: aiReplies,
        resolutionRate: resolved ? resolvedNoHuman / resolved : 0,
        transferRate: total ? humanTouched / total : 0,
      },
      firstResponseSeconds: firstResponse[0]?.avg ? Math.round(firstResponse[0].avg) : null,
      byChannel: byChannel.map((r) => ({ channel: r.channel, conversations: r._count._all })),
    };
  }
}
