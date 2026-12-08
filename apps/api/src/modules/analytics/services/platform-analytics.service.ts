/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/modules/database/database.service';
import { addDays } from 'src/utils/helpers/crypto.helper';
import type { AnalyticsRangeQueryDto } from '../dto/requests/analytics.dto';
import type { AiUsageRowDto, PlatformOverviewDto } from '../dto/responses/analytics.dto';
import { resolveRange } from './workspace-analytics.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Console Nexus AI : indicateurs globaux, toutes entreprises confondues. */
@Injectable()
export class PlatformAnalyticsService {
  constructor(private readonly db: DatabaseService) {}

  async overview(): Promise<PlatformOverviewDto> {
    const since = addDays(new Date(), -30);
    const [byStatus, users, mrr, aiConversations, aiCost] = await Promise.all([
      this.db.tenant.groupBy({ by: ['status'], _count: { _all: true } }),
      this.db.user.count(),
      this.db.subscription.aggregate({
        where: { tenant: { status: { in: ['ACTIVE', 'PAST_DUE'] } } },
        _sum: { priceCents: true },
      }),
      this.db.conversation.count({
        where: { createdAt: { gte: since }, messages: { some: { senderType: 'AI' } } },
      }),
      this.db.aIUsage.aggregate({
        where: { createdAt: { gte: since } },
        _sum: { costMicros: true },
      }),
    ]);
    const t = (s: string) => byStatus.find((r) => r.status === s)?._count._all ?? 0;
    return {
      workspaces: {
        total: byStatus.reduce((n, r) => n + r._count._all, 0),
        active: t('ACTIVE'),
        trial: t('TRIAL'),
        suspended: t('SUSPENDED'),
      },
      users,
      mrrCents: mrr._sum.priceCents ?? 0,
      aiConversations30d: aiConversations,
      aiCostMicros30d: aiCost._sum.costMicros ?? 0,
    };
  }

  /** Consommation IA par jour, fournisseur et modèle (suivi des coûts et des erreurs). */
  async aiUsage(query: AnalyticsRangeQueryDto): Promise<AiUsageRowDto[]> {
    const { from, to } = resolveRange(query);
    const rows = await this.db.$queryRaw<
      Array<
        AiUsageRowDto & {
          calls: bigint;
          errors: bigint;
          inputTokens: bigint;
          outputTokens: bigint;
          costMicros: bigint;
        }
      >
    >`
      SELECT to_char(date_trunc('day', "createdAt"), 'YYYY-MM-DD') AS day, provider, model,
             COUNT(*) AS calls, SUM("inputTokens") AS "inputTokens", SUM("outputTokens") AS "outputTokens",
             SUM("costMicros") AS "costMicros", COUNT(*) FILTER (WHERE NOT success) AS errors
      FROM ai_usage
      WHERE "createdAt" BETWEEN ${from} AND ${to}
      GROUP BY 1, 2, 3
      ORDER BY 1 DESC`;
    return rows.map((r) => ({
      ...r,
      calls: Number(r.calls),
      errors: Number(r.errors),
      inputTokens: Number(r.inputTokens),
      outputTokens: Number(r.outputTokens),
      costMicros: Number(r.costMicros),
    }));
  }
}
