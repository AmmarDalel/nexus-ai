/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useQuery } from '@tanstack/react-query';
import { Bot, Building2, Coins, Euro, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { StatCard } from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import {
  formatCents,
  formatMicros,
  formatNumber
} from '@shared/helpers/format.helper';
import { overviewQuery } from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function Overview() {
  const { t } = useTranslation();
  const { data, isPending } = useQuery(overviewQuery);
  return (
    <Page title={t('overview.title')} description={t('overview.description')}>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label={t('overview.workspaces')}
          icon={<Building2 />}
          loading={isPending}
          value={formatNumber(data?.workspaces.total ?? 0)}
          hint={t('overview.workspacesHint', {
            active: data?.workspaces.active ?? 0,
            trial: data?.workspaces.trial ?? 0
          })}
        />
        <StatCard
          label={t('overview.mrr')}
          icon={<Euro />}
          loading={isPending}
          value={formatCents(data?.mrrCents ?? 0)}
        />
        <StatCard
          label={t('overview.users')}
          icon={<Users />}
          loading={isPending}
          value={formatNumber(data?.users ?? 0)}
          hint={t('overview.suspended', {
            count: data?.workspaces.suspended ?? 0
          })}
        />
        <StatCard
          label={t('overview.aiConversations')}
          icon={<Bot />}
          loading={isPending}
          value={formatNumber(data?.aiConversations30d ?? 0)}
        />
        <StatCard
          label={t('overview.aiCost')}
          icon={<Coins />}
          loading={isPending}
          value={formatMicros(data?.aiCostMicros30d ?? 0)}
        />
      </div>
    </Page>
  );
}
