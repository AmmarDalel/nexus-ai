/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { INVITATION_TTL_DAYS, type WorkspaceRole } from '@nexus/shared';
import {
  Button,
  Sheet,
  SheetBody,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  Spinner,
  Textarea
} from '@shared/components/ui';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import {
  showErrorNotification,
  showSuccessNotification
} from '@shared/helpers/show-notification.helper';
import { useInviteMembersMutation } from '../../api/invitations';
import { MAX_INVITES_PER_BATCH } from '../../constants';
import { useTeamAccess } from '../../hooks/use-team-access';
import { RoleOptions } from '../ui/role-options';

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const isEmail = (value: string) => z.email().max(254).safeParse(value).success;

/** "a@x.fr, b@y.fr; c@z.fr" → unique, lower-cased addresses. */
function parseEmails(raw: string): string[] {
  const all = raw
    .split(/[\s,;]+/)
    .map((v) => v.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(all)];
}

const DEFAULT_ROLE: WorkspaceRole = 'AGENT';

const footerButtonClass = 'h-[34px] rounded-[8px] px-3.5 text-[13px]';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type InviteMembersDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

/** Side panel to invite people by email, with the role they will get. */
export function InviteMembersDialog({
  open,
  onOpenChange
}: InviteMembersDialogProps) {
  const { t } = useTranslation();
  const { assignable } = useTeamAccess();
  const [raw, setRaw] = useState('');
  const [role, setRole] = useState<WorkspaceRole>(
    assignable.includes(DEFAULT_ROLE)
      ? DEFAULT_ROLE
      : (assignable[0] ?? DEFAULT_ROLE)
  );
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setRaw('');
    setError(null);
  };

  const invite = useInviteMembersMutation({
    onSuccess: ({ sent, failed }) => {
      if (sent.length) {
        showSuccessNotification(
          t('team.inviteDialog.sent', { count: sent.length, email: sent[0] })
        );
      }
      if (!failed.length) {
        reset();
        onOpenChange(false);
        return;
      }
      // Keep only the addresses that still need attention, with the reason of each failure.
      setRaw(failed.map((f) => f.email).join(', '));
      const reasons = failed.map(({ email, error: cause }) =>
        t('team.inviteDialog.failed', {
          email,
          reason: getApiErrorMessage(cause)
        })
      );
      setError(reasons.join('\n'));
    },
    onError: (cause) => showErrorNotification(getApiErrorMessage(cause))
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const emails = parseEmails(raw);
    const invalid = emails.filter((email) => !isEmail(email));
    if (!emails.length) return setError(t('team.inviteDialog.required'));
    if (invalid.length)
      return setError(
        t('team.inviteDialog.invalid', { emails: invalid.join(', ') })
      );
    if (emails.length > MAX_INVITES_PER_BATCH)
      return setError(
        t('team.inviteDialog.tooMany', { max: MAX_INVITES_PER_BATCH })
      );
    setError(null);
    invite.mutate({ emails, role });
  };

  const pending = invite.isPending;

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (pending) return;
        if (!next) reset();
        onOpenChange(next);
      }}
    >
      <SheetContent closeLabel={t('common.close')}>
        <form
          onSubmit={submit}
          noValidate
          className="flex min-h-0 flex-1 flex-col"
        >
          <SheetHeader>
            <SheetTitle>{t('team.inviteDialog.title')}</SheetTitle>
            <SheetDescription>
              {t('team.inviteDialog.description', {
                days: INVITATION_TTL_DAYS
              })}
            </SheetDescription>
          </SheetHeader>

          <SheetBody>
            <div className="grid gap-2">
              <label
                htmlFor="invite-emails"
                className="text-[13px] font-semibold"
              >
                {t('team.inviteDialog.emails')}
              </label>
              <Textarea
                id="invite-emails"
                rows={4}
                autoFocus
                className="rounded-[8px]"
                value={raw}
                disabled={pending}
                onChange={(event) => {
                  setRaw(event.target.value);
                  if (error) setError(null);
                }}
                placeholder={t('team.inviteDialog.emailsPlaceholder')}
                aria-invalid={!!error}
                aria-describedby="invite-emails-hint invite-emails-error"
                spellCheck={false}
                autoCapitalize="off"
              />
              <p
                id="invite-emails-hint"
                className="text-xs text-muted-foreground"
              >
                {t('team.inviteDialog.emailsHint', {
                  max: MAX_INVITES_PER_BATCH
                })}
              </p>
              <p
                id="invite-emails-error"
                role="alert"
                className="text-[13px] whitespace-pre-line text-destructive empty:hidden"
              >
                {error}
              </p>
            </div>

            <RoleOptions
              legend={t('team.inviteDialog.role')}
              roles={assignable}
              value={role}
              onChange={setRole}
              disabled={pending}
            />
          </SheetBody>

          <SheetFooter>
            <SheetClose asChild>
              <Button
                type="button"
                variant="outline"
                disabled={pending}
                className={footerButtonClass}
              >
                {t('common.cancel')}
              </Button>
            </SheetClose>
            <Button
              type="submit"
              disabled={pending}
              aria-busy={pending}
              className={footerButtonClass}
            >
              {pending && <Spinner aria-hidden />}
              {pending
                ? t('team.inviteDialog.pending')
                : t('team.inviteDialog.submit')}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
