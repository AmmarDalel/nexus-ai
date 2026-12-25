/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkspaceSubscription } from '@nexus/shared';
import {
  useMembersPreview,
  useMembersSummary
} from '@features/team/api/members';
import { AvatarStack } from '@features/team/components/ui/avatar-stack';
import { Skeleton, buttonVariants, cn } from '@shared/components/ui';
import { formatNumber } from '@shared/helpers/format.helper';
import { subscriptionView } from '../helpers/subscription.helper';
import { SubscriptionStatus } from './subscription-status';
import { SubscriptionSummary } from './subscription-summary';
import { cardTitleClass, workspaceCardClass } from './ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const FACES = 5;

/** Side card of the workspace page: where the subscription stands and who is in the team. */
export function SubscriptionCard({
  subscription
}: {
  subscription: WorkspaceSubscription;
}) {
  const { t } = useTranslation();

  return (
    <section
      aria-labelledby="workspace-subscription-title"
      className={workspaceCardClass}
    >
      <header className="flex items-center justify-between gap-3">
        <h2 id="workspace-subscription-title" className={cardTitleClass}>
          {t('workspace.subscription.title')}
        </h2>
        <SubscriptionStatus phase={subscriptionView(subscription).phase} />
      </header>

      <SubscriptionSummary subscription={subscription} className="mt-[18px]" />

      <Link
        to="/team/plan"
        className={cn(
          buttonVariants(),
          'mt-3.5 h-11 w-full rounded-[12px] text-[14px] shadow-none'
        )}
      >
        {t('workspace.subscription.manage')}
      </Link>

      <TeamOverview />
    </section>
  );
}

/** Team at a glance. Owners and Admins, the only ones on this page, also manage members. */
function TeamOverview() {
  const { t } = useTranslation();
  const summary = useMembersSummary();
  const faces = useMembersPreview({ status: 'ACTIVE' }, FACES);

  const rows = summary.data && [
    { key: 'active', count: summary.data.active },
    { key: 'invited', count: summary.data.invited },
    { key: 'suspended', count: summary.data.suspended }
  ];

  return (
    <div className="mt-[22px] grid gap-4 border-t pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-[14px] font-semibold">
          {t('workspace.team.title')}
        </h3>
        <Link
          to="/team"
          className="inline-flex items-center gap-1 rounded-sm text-[13px] font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t('workspace.team.manage')}
          <ArrowUpRight aria-hidden className="size-3.5 rtl:-scale-x-100" />
        </Link>
      </div>

      {summary.isError ? (
        <p className="text-[13px] text-muted-foreground">
          {t('workspace.team.unavailable')}{' '}
          <button
            type="button"
            onClick={() => void summary.refetch()}
            className="cursor-pointer rounded-sm font-medium text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {t('common.retry')}
          </button>
        </p>
      ) : !rows ? (
        <div className="grid gap-3">
          <Skeleton className="h-7 w-32 rounded-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
        </div>
      ) : (
        <>
          <AvatarStack
            people={(faces.data?.nodes ?? []).map((m) => ({
              id: m.userId,
              name: m.name
            }))}
            extra={Math.max(0, (summary.data?.active ?? 0) - FACES)}
            itemClassName="size-[30px] text-[10.5px]"
          />
          <dl aria-live="polite" className="grid gap-2.5">
            {rows.map((row) => (
              <div
                key={row.key}
                className="flex items-baseline justify-between gap-3 text-[13px]"
              >
                <dt className="text-muted-foreground">
                  {t(`workspace.team.${row.key}`, { count: row.count })}
                </dt>
                <dd className="text-[14px] font-semibold tabular-nums">
                  {formatNumber(row.count)}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
    </div>
  );
}
