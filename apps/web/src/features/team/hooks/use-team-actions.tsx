/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import type { PendingInvitationItem, WorkspaceMemberItem } from '@nexus/shared';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useBulkMutation, type BulkOperation } from '../api/bulk';
import { useResendInvitationMutation } from '../api/invitations';
import { BulkActionDialog } from '../components/dialogs/bulk-action-dialog';
import { ChangeRoleDialog } from '../components/dialogs/change-role-dialog';
import { ConfirmTeamActionDialog } from '../components/dialogs/confirm-team-action-dialog';
import { invitationRow, type TeamRow } from '../helpers/team-rows.helper';

/* -------------------------------------------------------------------------- */
/*                                   Actions                                  */
/* -------------------------------------------------------------------------- */

/** Actions on someone's access that are confirmed first. */
export type ConfirmableAction =
  | {
      type: 'suspend' | 'reactivate' | 'remove';
      member: WorkspaceMemberItem;
    }
  | { type: 'revoke'; invitation: PendingInvitationItem };

/** The same action on several people (a selection, a summary card), confirmed first. */
export type BulkAction = {
  type: 'bulk';
  operation: BulkOperation;
  rows: readonly TeamRow[];
};

export type TeamAction =
  | ConfirmableAction
  | BulkAction
  | { type: 'changeRole'; member: WorkspaceMemberItem };

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

type UseTeamActionsOptions = {
  /** Called once a confirmed action succeeded. */
  onDone?: (action: ConfirmableAction | BulkAction) => void;
};

/**
 * One place for the actions of the team page, the grid and the member page: `request` opens the
 * matching dialog, `element` renders it (once per page).
 */
export function useTeamActions({ onDone }: UseTeamActionsOptions = {}) {
  const { t } = useTranslation();
  const [action, setAction] = useState<TeamAction | null>(null);
  const close = useCallback(() => setAction(null), []);

  const {
    mutate: resendInvitation,
    isPending: resending,
    variables: resendVariables
  } = useResendInvitationMutation({
    onSuccess: (invitation) =>
      showSuccessNotification(t('team.resent', { email: invitation.email })),
    onError: handleApiError
  });

  const resend = useCallback(
    (invitation: PendingInvitationItem) =>
      resendInvitation({ invitationId: invitation.id }),
    [resendInvitation]
  );

  // Sending the links again changes nobody's access: no confirmation.
  const { mutate: resendMany, isPending: resendingMany } = useBulkMutation({
    onSuccess: ({ done, failed }) => {
      if (done)
        showSuccessNotification(t('team.bulk.resend.success', { count: done }));
      if (failed.length) handleApiError(failed[0]!.error);
    },
    onError: handleApiError
  });

  const resendAll = useCallback(
    (invitations: readonly PendingInvitationItem[]) => {
      if (invitations.length === 1) return resend(invitations[0]!);
      resendMany({
        operation: { type: 'resend' },
        rows: invitations.map(invitationRow)
      });
    },
    [resend, resendMany]
  );

  let element: ReactNode = null;
  if (action?.type === 'changeRole') {
    element = <ChangeRoleDialog member={action.member} onClose={close} />;
  } else if (action?.type === 'bulk') {
    element = (
      <BulkActionDialog action={action} onClose={close} onDone={onDone} />
    );
  } else if (action) {
    element = (
      <ConfirmTeamActionDialog
        action={action}
        onClose={close}
        onDone={onDone}
      />
    );
  }

  return {
    request: setAction,
    resend,
    /** Sends every given invitation again (one or several). */
    resendAll,
    /** Invitation being sent again, if any. */
    resendingId: resending ? (resendVariables?.invitationId ?? null) : null,
    resendingAll: resendingMany,
    element
  };
}

export type TeamActions = ReturnType<typeof useTeamActions>;
