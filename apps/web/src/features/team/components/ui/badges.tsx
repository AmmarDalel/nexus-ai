/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useTranslation } from 'react-i18next';
import type { WorkspaceRole } from '@nexus/shared';
import { cn } from '@shared/components/ui';
import { ROLE_STYLES } from '../../constants';

/* -------------------------------------------------------------------------- */
/*                                    Role                                    */
/* -------------------------------------------------------------------------- */

export function RoleBadge({
  role,
  className
}: {
  role: WorkspaceRole;
  className?: string;
}) {
  const { t } = useTranslation();
  const { icon: Icon, badge } = ROLE_STYLES[role];
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 rounded-full px-[11px] text-[12.5px] font-medium whitespace-nowrap',
        badge,
        className
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {t(`team.roles.${role}`)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Status                                   */
/* -------------------------------------------------------------------------- */

export type TeamStatus = 'ACTIVE' | 'SUSPENDED' | 'INVITED' | 'EXPIRED';

const STATUS_DOT: Record<TeamStatus, string> = {
  ACTIVE: 'bg-emerald-500',
  SUSPENDED: 'bg-orange-500',
  INVITED: 'bg-blue-500',
  EXPIRED: 'bg-muted-foreground/60'
};

/** Colored dot and label: the color is never the only signal. */
export function StatusBadge({
  status,
  className
}: {
  status: TeamStatus;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <span
      className={cn(
        'inline-flex items-center gap-[9px] text-[13.5px] font-medium whitespace-nowrap',
        status === 'EXPIRED' && 'text-muted-foreground',
        className
      )}
    >
      <span
        aria-hidden
        className={cn('size-2 shrink-0 rounded-full', STATUS_DOT[status])}
      />
      {t(`team.status.${status}`)}
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    You                                     */
/* -------------------------------------------------------------------------- */

/** Marks the signed-in member in a list. */
export function YouBadge() {
  const { t } = useTranslation();
  return (
    <span className="inline-flex h-[18px] items-center rounded-[5px] border border-primary/30 bg-primary/5 px-[5px] text-[11px] font-medium text-primary">
      {t('team.you')}
    </span>
  );
}
