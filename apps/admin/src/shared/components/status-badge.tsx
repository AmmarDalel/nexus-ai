import { useTranslation } from 'react-i18next';
import type { TenantStatus } from '@nexus/shared';
import { Badge } from '@shared/components/ui';

const VARIANT = {
  TRIAL: 'info',
  ACTIVE: 'success',
  PAST_DUE: 'warning',
  SUSPENDED: 'destructive',
  DEACTIVATED: 'muted'
} as const;

export function TenantStatusBadge({ status }: { status: TenantStatus }) {
  const { t } = useTranslation();
  return (
    <Badge variant={VARIANT[status]}>
      {t(`workspaces.statuses.${status}`)}
    </Badge>
  );
}
