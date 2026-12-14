/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  Building2,
  History,
  KeyRound,
  Lock,
  LockOpen,
  LogIn,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MemberActivityItem, MemberActivityType } from '@nexus/shared';
import { Button, EmptyState, Skeleton, cn } from '@shared/components/ui';
import { formatDateTime } from '@shared/helpers/format.helper';
import { useMemberActivity } from '../../api/members';
import { formatElapsed } from '../../helpers/elapsed.helper';

/* -------------------------------------------------------------------------- */
/*                                    Look                                    */
/* -------------------------------------------------------------------------- */

const LOOK: Record<MemberActivityType, { icon: LucideIcon; tone: string }> = {
  CREATED_WORKSPACE: {
    icon: Building2,
    tone: 'bg-violet-500/10 text-violet-700 dark:text-violet-300'
  },
  JOINED: { icon: UserPlus, tone: 'bg-primary/10 text-primary' },
  SIGNED_IN: { icon: LogIn, tone: 'bg-muted text-muted-foreground' },
  PASSWORD_CHANGED: { icon: KeyRound, tone: 'bg-muted text-muted-foreground' },
  ROLE_CHANGED: {
    icon: ShieldCheck,
    tone: 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
  },
  SUSPENDED: {
    icon: Lock,
    tone: 'bg-orange-500/10 text-orange-700 dark:text-orange-300'
  },
  REACTIVATED: {
    icon: LockOpen,
    tone: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
  }
};

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** What happened to the member's account, newest first, read from the audit trail. */
export function MemberActivity({ memberId }: { memberId: string }) {
  const { t } = useTranslation();
  const { data, isPending, isError, refetch } = useMemberActivity(memberId);

  if (isPending) {
    return (
      <div className="mt-5 grid gap-4" aria-busy="true">
        <span className="sr-only">{t('app.loading')}</span>
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="flex items-center gap-3.5">
            <Skeleton className="size-8 rounded-full" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <EmptyState
        className="mt-5"
        icon={<AlertCircle />}
        title={t('team.detail.activity.error')}
        action={
          <Button variant="outline" size="sm" onClick={() => void refetch()}>
            {t('common.retry')}
          </Button>
        }
      />
    );
  }

  if (!data.length) {
    return (
      <EmptyState
        className="mt-5"
        icon={<History />}
        title={t('team.detail.activity.empty')}
      />
    );
  }

  return (
    <ol className="mt-5">
      {data.map((entry, index) => (
        <ActivityEntry
          key={entry.id}
          entry={entry}
          last={index === data.length - 1}
        />
      ))}
    </ol>
  );
}

function ActivityEntry({
  entry,
  last
}: {
  entry: MemberActivityItem;
  last: boolean;
}) {
  const { t } = useTranslation();
  const { icon: Icon, tone } = LOOK[entry.type];

  const text =
    entry.type === 'ROLE_CHANGED' && entry.fromRole && entry.toRole
      ? t('team.detail.activity.types.ROLE_CHANGED', {
          from: t(`team.roles.${entry.fromRole}`),
          to: t(`team.roles.${entry.toRole}`)
        })
      : t(`team.detail.activity.types.${entry.type}`);

  return (
    <li className="relative flex gap-3.5 pb-5 last:pb-0">
      {/* The thread joining the events. */}
      {!last && (
        <span
          aria-hidden
          className="absolute start-4 top-9 bottom-1 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2"
        />
      )}
      <span
        aria-hidden
        className={cn(
          'grid size-8 shrink-0 place-items-center rounded-full',
          tone
        )}
      >
        <Icon className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 pt-1.5">
        <p className="min-w-0 text-[13.5px]">
          <span className="font-medium">{text}</span>
          {entry.actorName && (
            <span className="text-muted-foreground">
              {' · '}
              {t('team.detail.activity.by', { name: entry.actorName })}
            </span>
          )}
        </p>
        <time
          dateTime={entry.at}
          title={formatDateTime(entry.at)}
          className="shrink-0 text-[12.5px] text-muted-foreground"
        >
          {formatElapsed(t, entry.at)}
        </time>
      </div>
    </li>
  );
}
