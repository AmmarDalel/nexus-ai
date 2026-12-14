/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LucideIcon } from 'lucide-react';
import { Lock, LockOpen, MailX, Trash2 } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { revokeInvitation } from '../../api/invitations';
import {
  reactivateMember,
  removeMember,
  suspendMember
} from '../../api/members';
import { useTeamMutation } from '../../api/use-team-mutation';
import type { ConfirmableAction } from '../../hooks/use-team-actions';
import { ConfirmShell } from './confirm-shell';

/* -------------------------------------------------------------------------- */
/*                                   Actions                                  */
/* -------------------------------------------------------------------------- */

const LOOK: Record<
  ConfirmableAction['type'],
  { icon: LucideIcon; danger: boolean }
> = {
  suspend: { icon: Lock, danger: true },
  reactivate: { icon: LockOpen, danger: false },
  remove: { icon: Trash2, danger: true },
  revoke: { icon: MailX, danger: true }
};

function runAction(action: ConfirmableAction) {
  switch (action.type) {
    case 'suspend':
      return suspendMember({ memberId: action.member.id });
    case 'reactivate':
      return reactivateMember({ memberId: action.member.id });
    case 'remove':
      return removeMember({ memberId: action.member.id });
    case 'revoke':
      return revokeInvitation({ invitationId: action.invitation.id });
  }
}

/** Interpolation values of the texts: who the action is about. */
const subjectOf = (action: ConfirmableAction) =>
  action.type === 'revoke'
    ? { email: action.invitation.email }
    : { name: action.member.name };

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ConfirmTeamActionDialogProps = {
  action: ConfirmableAction;
  onClose: () => void;
  /** Called once the action succeeded (e.g. leave the page of a removed member). */
  onDone?: (action: ConfirmableAction) => void;
};

/** Confirms an action on one person's access. */
export function ConfirmTeamActionDialog({
  action,
  onClose,
  onDone
}: ConfirmTeamActionDialogProps) {
  const { t } = useTranslation();
  const subject = subjectOf(action);
  const key = `team.confirm.${action.type}`;

  const mutation = useTeamMutation(() => runAction(action), {
    onSuccess: () => {
      showSuccessNotification(t(`${key}.success`, subject));
      onClose();
      onDone?.(action);
    },
    onError: handleApiError
  });

  return (
    <ConfirmShell
      {...LOOK[action.type]}
      title={t(`${key}.title`, subject)}
      description={
        <Trans
          i18nKey={`${key}.description`}
          values={subject}
          components={{ b: <b className="font-semibold text-foreground" /> }}
        />
      }
      confirmLabel={t(`${key}.confirm`)}
      pending={mutation.isPending}
      onConfirm={() => mutation.mutate(undefined)}
      onClose={onClose}
    />
  );
}
