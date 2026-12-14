/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Lock, LockOpen, RefreshCw, Trash2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkspaceRole } from '@nexus/shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn
} from '@shared/components/ui';
import { bulkTargets, type BulkOperation } from '../../api/bulk';
import type { TeamRow } from '../../helpers/team-rows.helper';
import type { TeamAccess } from '../../hooks/use-team-access';
import type { TeamActions } from '../../hooks/use-team-actions';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type SelectionBarProps = {
  rows: readonly TeamRow[];
  access: TeamAccess;
  actions: TeamActions;
  onClear: () => void;
};

const buttonClass =
  'inline-flex h-[30px] cursor-pointer items-center gap-1.5 rounded-[8px] border bg-card px-2.5 text-[12px] font-medium whitespace-nowrap transition-colors outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 [&_svg]:size-3.5';

/**
 * Actions on the checked rows. Each one is offered only when it changes someone: no "suspend"
 * for a selection of suspended members. The dialog then confirms, naming who is affected.
 */
export function SelectionBar({
  rows,
  access,
  actions,
  onClear
}: SelectionBarProps) {
  const { t } = useTranslation();

  const request = (operation: BulkOperation) =>
    actions.request({ type: 'bulk', operation, rows });
  const applies = (operation: BulkOperation) =>
    bulkTargets(operation, rows).length > 0;

  const roles = access.assignable.filter((role) =>
    applies({ type: 'changeRole', role })
  );

  return (
    <div
      role="region"
      aria-label={t('team.selection.label')}
      className="mx-[18px] mb-3 flex min-h-[54px] flex-wrap items-center gap-2 rounded-[12px] border border-primary/25 bg-primary/[0.06] px-4 py-2.5"
    >
      <p
        aria-live="polite"
        className="me-3 text-[13px] font-semibold text-primary"
      >
        {t('team.selection.count', { count: rows.length })}
      </p>

      {roles.length > 0 && (
        // Controlled with "": the trigger always shows the prompt, a choice only opens the dialog.
        <Select
          value=""
          onValueChange={(role) =>
            request({ type: 'changeRole', role: role as WorkspaceRole })
          }
        >
          <SelectTrigger size="sm" aria-label={t('team.selection.changeRole')}>
            <SelectValue placeholder={t('team.selection.changeRole')} />
          </SelectTrigger>
          <SelectContent>
            {roles.map((role) => (
              <SelectItem key={role} value={role}>
                {t(`team.roles.${role}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}

      {applies({ type: 'suspend' }) && (
        <BarButton icon={<Lock />} onClick={() => request({ type: 'suspend' })}>
          {t('team.actions.suspend')}
        </BarButton>
      )}
      {applies({ type: 'reactivate' }) && (
        <BarButton
          icon={<LockOpen />}
          onClick={() => request({ type: 'reactivate' })}
        >
          {t('team.actions.reactivate')}
        </BarButton>
      )}
      {applies({ type: 'resend' }) && (
        <BarButton
          icon={<RefreshCw />}
          onClick={() => request({ type: 'resend' })}
        >
          {t('team.selection.resend')}
        </BarButton>
      )}
      <BarButton
        icon={<Trash2 />}
        danger
        onClick={() => request({ type: 'remove' })}
      >
        {t('team.selection.remove')}
      </BarButton>

      <button
        type="button"
        onClick={onClear}
        aria-label={t('team.selection.clear')}
        title={t('team.selection.clear')}
        className="ms-auto grid size-[30px] cursor-pointer place-items-center rounded-[8px] text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}

function BarButton({
  icon,
  danger,
  onClick,
  children
}: {
  icon: ReactNode;
  danger?: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        buttonClass,
        danger && 'text-destructive hover:bg-destructive/5'
      )}
    >
      {icon}
      {children}
    </button>
  );
}
