/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { MailCheck, UserRoundX, Users, type LucideIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkspaceSettings } from '@nexus/shared';
import { useMembersSummary } from '@features/team/api/members';
import type { TeamStatusFilter } from '@features/team/constants';
import { Skeleton, cn } from '@shared/components/ui';
import { formatLongDate, formatNumber } from '@shared/helpers/format.helper';
import { useWorkspaceSettings } from '../api/workspace';
import { SettingsLoadError } from '../components/settings-load-error';
import { SubscriptionStatus } from '../components/subscription-status';
import {
  cardSubtitleClass,
  cardTitleClass,
  workspaceCardClass
} from '../components/ui/styles';
import { subscriptionView } from '../helpers/subscription.helper';
import { useSubscriptionText } from '../hooks/use-subscription-text';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const sectionCardClass = cn(
  workspaceCardClass,
  'overflow-hidden p-0 max-sm:p-0'
);

/**
 * "Team and access › Plan and billing". Shows what the platform knows today: the subscription
 * status, the trial and the team. Plans, payment and invoices need a billing backend first.
 */
export default function WorkspacePlanPage() {
  const settings = useWorkspaceSettings();

  if (settings.isError)
    return <SettingsLoadError onRetry={() => void settings.refetch()} />;

  if (!settings.data)
    return (
      <div className="grid gap-5" aria-busy>
        <Skeleton className={cn(workspaceCardClass, 'h-[300px] border-0')} />
        <Skeleton className={cn(workspaceCardClass, 'h-[220px] border-0')} />
      </div>
    );

  return (
    <div className="grid gap-5">
      <PlanOverview settings={settings.data} />
      <SubscriptionDetails settings={settings.data} />
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Sections                                  */
/* -------------------------------------------------------------------------- */

function PlanOverview({ settings }: { settings: WorkspaceSettings }) {
  const { t } = useTranslation();
  const { phase, headline, detail, countdown } = useSubscriptionText(
    settings.subscription
  );

  return (
    <section aria-labelledby="plan-title" className={sectionCardClass}>
      <header className="p-6 max-sm:p-[18px]">
        <span className="mb-1.5 block text-[12.5px] font-medium text-muted-foreground">
          {t('workspace.plan.eyebrow')}
        </span>
        <div className="flex flex-wrap items-center gap-2.5">
          <h2
            id="plan-title"
            className="text-[22px] font-semibold tracking-[-0.02em]"
          >
            {headline}
          </h2>
          <SubscriptionStatus phase={phase} />
        </div>
        <p className="mt-1.5 text-[13.5px] text-muted-foreground">
          {detail}
          {countdown && (
            <>
              {' · '}
              <b className="font-semibold text-foreground">{countdown}</b>
            </>
          )}
        </p>
      </header>

      <TeamMeters />
    </section>
  );
}

type Meter = {
  status: TeamStatusFilter;
  icon: LucideIcon;
  count: number;
};

/** The team today, each figure opening the matching list. No quota exists yet: counts only. */
function TeamMeters() {
  const { t } = useTranslation();
  const summary = useMembersSummary();
  const meters: Meter[] | undefined = summary.data && [
    { status: 'ACTIVE', icon: Users, count: summary.data.active },
    { status: 'INVITED', icon: MailCheck, count: summary.data.invited },
    { status: 'SUSPENDED', icon: UserRoundX, count: summary.data.suspended }
  ];

  return (
    <div className="border-t bg-[color-mix(in_srgb,var(--background)_35%,var(--card))] px-6 pt-5 pb-6 max-sm:px-[18px]">
      <div className="mb-4 flex items-baseline gap-2.5">
        <h3 className="text-[14px] font-semibold">
          {t('workspace.plan.team')}
        </h3>
        <span className="text-[12.5px] text-muted-foreground">
          {t('workspace.plan.teamHint')}
        </span>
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
      ) : (
        <ul
          aria-live="polite"
          className="grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {meters
            ? meters.map(({ status, icon: Icon, count }) => (
                <li key={status}>
                  <Link
                    to="/team"
                    search={{ status }}
                    className="grid min-w-0 gap-2 rounded-[14px] border bg-card px-4 py-3.5 outline-none transition-[border-color,box-shadow] duration-200 hover:border-[color-mix(in_srgb,var(--primary)_30%,var(--border))] hover:shadow-[0_10px_24px_-20px_rgb(9_50_44/0.5)] focus-visible:ring-3 focus-visible:ring-ring/50 motion-reduce:transition-none"
                  >
                    <span className="flex items-center gap-[7px] truncate text-[12.5px] font-medium text-muted-foreground">
                      <Icon aria-hidden className="size-[15px] shrink-0" />
                      {t(`workspace.plan.meters.${status}`)}
                    </span>
                    <b className="text-[20px] font-semibold tracking-[-0.02em] tabular-nums">
                      {formatNumber(count)}
                    </b>
                  </Link>
                </li>
              ))
            : Array.from({ length: 3 }, (_, i) => (
                <li key={i}>
                  <Skeleton className="h-[86px] rounded-[14px]" />
                </li>
              ))}
        </ul>
      )}
    </div>
  );
}

function SubscriptionDetails({ settings }: { settings: WorkspaceSettings }) {
  const { t } = useTranslation();
  const { subscription } = settings;

  const rows = [
    {
      key: 'status',
      value: <SubscriptionStatus phase={subscriptionView(subscription).phase} />
    },
    { key: 'createdAt', value: formatLongDate(settings.createdAt) },
    ...(subscription.trialEndsAt
      ? [
          {
            key: 'trialEndsAt',
            value: formatLongDate(subscription.trialEndsAt)
          }
        ]
      : [])
  ];

  return (
    <section aria-labelledby="plan-details-title" className={sectionCardClass}>
      <header className="border-b px-6 pt-5 pb-4 max-sm:px-[18px]">
        <h2 id="plan-details-title" className={cardTitleClass}>
          {t('workspace.plan.details')}
        </h2>
        <p className={cardSubtitleClass}>{t('workspace.plan.detailsHint')}</p>
      </header>
      <dl className="px-6 max-sm:px-[18px]">
        {rows.map((row) => (
          <div
            key={row.key}
            className="grid min-h-[60px] grid-cols-1 items-center gap-1.5 py-3 not-first:border-t not-first:border-[color-mix(in_srgb,var(--border)_75%,transparent)] sm:grid-cols-[220px_minmax(0,1fr)] sm:gap-4"
          >
            <dt className="text-[13px] text-muted-foreground">
              {t(`workspace.plan.rows.${row.key}`)}
            </dt>
            <dd className="text-[14px] font-semibold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="border-t px-6 py-4 text-[13px] text-muted-foreground max-sm:px-[18px]">
        {t('workspace.plan.billingSoon')}
      </p>
    </section>
  );
}
