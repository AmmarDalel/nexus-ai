/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Bot, Clock, MessagesSquare, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CHANNEL_META, type AnalyticsOverview } from '@nexus/shared';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  StatCard
} from '@shared/components/ui';
import {
  formatDuration,
  formatNumber,
  formatPercent
} from '@shared/helpers/format.helper';

/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

export function OverviewStats({
  data,
  loading
}: {
  data?: AnalyticsOverview;
  loading?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t('stats.conversations')}
        icon={<MessagesSquare />}
        loading={loading}
        value={formatNumber(data?.conversations.total ?? 0)}
        hint={t('stats.open', { count: data?.conversations.open ?? 0 })}
      />
      <StatCard
        label={t('stats.aiResolution')}
        icon={<Bot />}
        loading={loading}
        value={formatPercent(data?.ai.resolutionRate ?? 0)}
        hint={t('stats.aiResolutionHint')}
      />
      <StatCard
        label={t('stats.transfer')}
        icon={<Users />}
        loading={loading}
        value={formatPercent(data?.ai.transferRate ?? 0)}
      />
      <StatCard
        label={t('stats.firstResponse')}
        icon={<Clock />}
        loading={loading}
        value={
          data?.firstResponseSeconds != null
            ? formatDuration(data.firstResponseSeconds)
            : '—'
        }
        hint={t('stats.firstResponseHint')}
      />
    </div>
  );
}

/** Répartition par canal : barres horizontales étiquetées (lisibles sans légende). */
export function ChannelBreakdown({ data }: { data?: AnalyticsOverview }) {
  const { t } = useTranslation();
  const rows = [...(data?.byChannel ?? [])].sort(
    (a, b) => b.conversations - a.conversations
  );
  const max = Math.max(1, ...rows.map((r) => r.conversations));
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>{t('stats.byChannel')}</CardTitle>
          <CardDescription>
            {formatNumber(data?.conversations.total ?? 0)}{' '}
            {t('stats.conversations').toLowerCase()}
          </CardDescription>
        </div>
      </CardHeader>
      {rows.length === 0 ? (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {t('stats.noData')}
        </p>
      ) : (
        <ul className="space-y-3.5">
          {rows.map((r) => (
            <li
              key={r.channel}
              className="grid grid-cols-[110px_1fr_48px] items-center gap-3 text-sm"
            >
              <span className="truncate text-muted-foreground">
                {CHANNEL_META[r.channel].label}
              </span>
              <span className="h-2.5 overflow-hidden rounded-full bg-muted">
                <span
                  className="block h-full rounded-full"
                  style={{
                    width: `${(r.conversations / max) * 100}%`,
                    backgroundColor: CHANNEL_META[r.channel].color
                  }}
                />
              </span>
              <span className="text-right font-medium tabular-nums">
                {formatNumber(r.conversations)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
