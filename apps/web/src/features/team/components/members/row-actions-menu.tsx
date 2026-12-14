/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useNavigate } from '@tanstack/react-router';
import {
  Lock,
  LockOpen,
  MailX,
  MoreHorizontal,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserRound
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { PendingInvitationItem, WorkspaceMemberItem } from '@nexus/shared';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  cn
} from '@shared/components/ui';
import type { TeamRow } from '../../helpers/team-rows.helper';
import type { TeamAccess } from '../../hooks/use-team-access';
import type { TeamActions } from '../../hooks/use-team-actions';
import { teamMenuContentClass, teamMenuItemClass } from '../ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type RowActionsMenuProps = {
  row: TeamRow;
  access: TeamAccess;
  actions: TeamActions;
  /** outline: round bordered button (table); ghost: quiet, for cards. */
  variant?: 'outline' | 'ghost';
  className?: string;
};

/** "…" menu of a member or an invitation: only the actions the signed-in member may take. */
export function RowActionsMenu({
  row,
  access,
  actions,
  variant = 'outline',
  className
}: RowActionsMenuProps) {
  const { t } = useTranslation();

  // An invitation the member may not manage has no action at all: no empty menu.
  if (row.kind === 'invitation' && !access.canManage(row.invitation.role))
    return null;

  const label = row.kind === 'member' ? row.member.name : row.invitation.email;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger
        aria-label={t('team.actions.menu', { name: label })}
        className={cn(
          'grid shrink-0 cursor-pointer place-items-center text-foreground transition-[color,background-color,opacity] outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-muted',
          variant === 'outline'
            ? 'size-[34px] rounded-full border bg-card'
            : 'size-8 rounded-[9px] text-muted-foreground hover:text-foreground',
          className
        )}
      >
        <MoreHorizontal aria-hidden className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className={teamMenuContentClass}>
        {row.kind === 'member' ? (
          <MemberItems member={row.member} access={access} actions={actions} />
        ) : (
          <InvitationItems invitation={row.invitation} actions={actions} />
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Items                                   */
/* -------------------------------------------------------------------------- */

function MemberItems({
  member,
  access,
  actions
}: {
  member: WorkspaceMemberItem;
  access: TeamAccess;
  actions: TeamActions;
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const manageable = access.canManage(member.role, member.userId);
  const suspended = member.status === 'SUSPENDED';

  return (
    <>
      <DropdownMenuItem
        className={teamMenuItemClass}
        onSelect={() =>
          void navigate({
            to: '/team/members/$memberId',
            params: { memberId: member.id }
          })
        }
      >
        <UserRound />
        {t('team.actions.open')}
      </DropdownMenuItem>
      {manageable && (
        <>
          <DropdownMenuItem
            className={teamMenuItemClass}
            onSelect={() => actions.request({ type: 'changeRole', member })}
          >
            <ShieldCheck />
            {t('team.actions.changeRole')}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={teamMenuItemClass}
            onSelect={() =>
              actions.request({
                type: suspended ? 'reactivate' : 'suspend',
                member
              })
            }
          >
            {suspended ? <LockOpen /> : <Lock />}
            {suspended
              ? t('team.actions.reactivate')
              : t('team.actions.suspend')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            className={teamMenuItemClass}
            variant="destructive"
            onSelect={() => actions.request({ type: 'remove', member })}
          >
            <Trash2 className="!text-destructive" />
            {t('team.actions.remove')}
          </DropdownMenuItem>
        </>
      )}
    </>
  );
}

function InvitationItems({
  invitation,
  actions
}: {
  invitation: PendingInvitationItem;
  actions: TeamActions;
}) {
  const { t } = useTranslation();
  return (
    <>
      <DropdownMenuItem
        className={teamMenuItemClass}
        disabled={actions.resendingId === invitation.id}
        onSelect={() => actions.resend(invitation)}
      >
        <RefreshCw />
        {t('team.actions.resend')}
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem
        className={teamMenuItemClass}
        variant="destructive"
        onSelect={() => actions.request({ type: 'revoke', invitation })}
      >
        <MailX className="!text-destructive" />
        {t('team.actions.revoke')}
      </DropdownMenuItem>
    </>
  );
}
