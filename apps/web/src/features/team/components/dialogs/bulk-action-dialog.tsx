/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LucideIcon } from 'lucide-react';
import { Lock, LockOpen, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  getApiErrorMessage,
  handleApiError
} from '@shared/helpers/error-message.helper';
import {
  showErrorNotification,
  showSuccessNotification
} from '@shared/helpers/show-notification.helper';
import {
  bulkTargets,
  useBulkMutation,
  type BulkOperation
} from '../../api/bulk';
import { rowName } from '../../helpers/team-row-display.helper';
import type { BulkAction } from '../../hooks/use-team-actions';
import { ConfirmShell } from './confirm-shell';

/* -------------------------------------------------------------------------- */
/*                                    Look                                    */
/* -------------------------------------------------------------------------- */

const LOOK: Record<
  BulkOperation['type'],
  { icon: LucideIcon; danger: boolean }
> = {
  suspend: { icon: Lock, danger: true },
  reactivate: { icon: LockOpen, danger: false },
  remove: { icon: Trash2, danger: true },
  changeRole: { icon: ShieldCheck, danger: false },
  resend: { icon: RefreshCw, danger: false }
};

/** Names listed in full up to this count, then "and N others". */
const NAMED = 4;

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type BulkActionDialogProps = {
  action: BulkAction;
  onClose: () => void;
  onDone?: (action: BulkAction) => void;
};

/**
 * Confirms an action on several people, naming them. Only the rows it changes are counted: a
 * selection may hold people it does not apply to (suspending who is already suspended).
 */
export function BulkActionDialog({
  action,
  onClose,
  onDone
}: BulkActionDialogProps) {
  const { t } = useTranslation();
  const { operation } = action;
  const targets = bulkTargets(operation, action.rows);
  const key = `team.bulk.${operation.type}`;
  const role =
    operation.type === 'changeRole' ? t(`team.roles.${operation.role}`) : '';

  const names = targets.slice(0, NAMED).map(rowName);
  const others = targets.length - names.length;

  const mutation = useBulkMutation({
    onSuccess: ({ done, failed }) => {
      if (done)
        showSuccessNotification(t(`${key}.success`, { count: done, role }));
      if (failed.length) {
        showErrorNotification(
          t('team.bulk.failed', {
            count: failed.length,
            reason: getApiErrorMessage(failed[0]!.error)
          })
        );
      }
      onClose();
      onDone?.(action);
    },
    onError: handleApiError
  });

  return (
    <ConfirmShell
      {...LOOK[operation.type]}
      title={t(`${key}.title`, { count: targets.length, role })}
      description={
        <>
          <p className="mb-2.5 font-medium text-foreground">
            {others > 0
              ? t('team.bulk.namesAndOthers', {
                  names: names.join(', '),
                  count: others
                })
              : names.join(', ')}
          </p>
          <p>{t(`${key}.description`, { count: targets.length, role })}</p>
        </>
      }
      confirmLabel={t(`${key}.confirm`, { count: targets.length, role })}
      pending={mutation.isPending}
      onConfirm={() => mutation.mutate({ operation, rows: targets })}
      onClose={onClose}
    />
  );
}
