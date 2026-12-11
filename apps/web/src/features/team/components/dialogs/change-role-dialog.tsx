/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { WorkspaceMemberItem, WorkspaceRole } from '@nexus/shared';
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Spinner
} from '@shared/components/ui';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useChangeMemberRoleMutation } from '../../api/members';
import { useTeamAccess } from '../../hooks/use-team-access';
import { RoleOptions } from '../ui/role-options';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ChangeRoleDialogProps = {
  member: WorkspaceMemberItem;
  onClose: () => void;
};

/** Mounted for one member at a time: the selection starts from the current role. */
export function ChangeRoleDialog({ member, onClose }: ChangeRoleDialogProps) {
  const { t } = useTranslation();
  const { assignable } = useTeamAccess();
  const [role, setRole] = useState<WorkspaceRole>(member.role);

  const change = useChangeMemberRoleMutation({
    onSuccess: (updated) => {
      showSuccessNotification(
        t('team.roleDialog.success', {
          name: updated.name,
          role: t(`team.roles.${updated.role}`)
        })
      );
      onClose();
    },
    onError: handleApiError
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (role === member.role) return onClose();
    change.mutate({ memberId: member.id, role });
  };

  const pending = change.isPending;

  return (
    <Dialog
      open
      onOpenChange={(next) => {
        if (!next && !pending) onClose();
      }}
    >
      <DialogContent closeLabel={t('common.close')}>
        <form onSubmit={submit} className="flex min-h-0 flex-col">
          <DialogHeader>
            <DialogTitle>{t('team.roleDialog.title')}</DialogTitle>
            <DialogDescription>
              {member.name} · {member.email}
            </DialogDescription>
          </DialogHeader>

          <DialogBody>
            <RoleOptions
              legend={t('team.table.role')}
              roles={assignable}
              value={role}
              onChange={setRole}
              disabled={pending}
            />
            <p className="flex items-start gap-2 rounded-xl bg-muted/60 px-3.5 py-3 text-[13px] text-muted-foreground">
              <Info aria-hidden className="mt-px size-4 shrink-0" />
              {t('team.roleDialog.note')}
            </p>
          </DialogBody>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={pending}>
                {t('common.cancel')}
              </Button>
            </DialogClose>
            <Button type="submit" disabled={pending} aria-busy={pending}>
              {pending && <Spinner aria-hidden />}
              {pending
                ? t('team.roleDialog.pending')
                : t('team.roleDialog.submit')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
