/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Inbox, Send, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, StatCard } from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import { formatNumber } from '@shared/helpers/format.helper';
import { analyticsQuery } from '../api/analytics.api';
import { ChannelBreakdown, OverviewStats } from '../components/overview-stats';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const RANGES = [7, 30, 90] as const;

export function Analytics() {
  const { t } = useTranslation();
  const [days, setDays] = useState<(typeof RANGES)[number]>(30);
  const { data, isPending } = useQuery(analyticsQuery(days));

  return (
    <Page
      title={t('analytics.title')}
      description={t('analytics.description')}
      actions={
        <div className="inline-flex rounded-xl border bg-card p-1" role="group">
          {RANGES.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={d === days ? 'secondary' : 'ghost'}
              aria-pressed={d === days}
              onClick={() => setDays(d)}
            >
              {t('analytics.range', { days: d })}
            </Button>
          ))}
        </div>
      }
    >
      <OverviewStats data={data} loading={isPending} />
      <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
        <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-1">
          <StatCard
            label={t('stats.received')}
            icon={<Inbox />}
            loading={isPending}
            value={formatNumber(data?.messages.received ?? 0)}
          />
          <StatCard
            label={t('stats.sent')}
            icon={<Send />}
            loading={isPending}
            value={formatNumber(data?.messages.sent ?? 0)}
          />
          <StatCard
            label={t('stats.autoReplies')}
            icon={<Sparkles />}
            loading={isPending}
            value={formatNumber(data?.ai.autoReplies ?? 0)}
          />
        </div>
        <ChannelBreakdown data={data} />
      </div>
    </Page>
  );
}
