/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  CircleCheck,
  Eye,
  LockOpen,
  Plus,
  RefreshCw,
  ShieldCheck
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { WORKSPACE_ROLES, type MembersSummary } from '@nexus/shared';
import { DropdownMenuItem, cn } from '@shared/components/ui';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { useInvitations } from '../../api/invitations';
import { useMembersPreview, useMembersSummary } from '../../api/members';
import { ROLE_STYLES, type TeamStatusFilter } from '../../constants';
import { formatElapsed } from '../../helpers/elapsed.helper';
import { memberRow } from '../../helpers/team-rows.helper';
import { useTeamAccess } from '../../hooks/use-team-access';
import type { TeamActions } from '../../hooks/use-team-actions';
import { AvatarStack } from '../ui/avatar-stack';
import { StatCell, StatPanel, StatPerson } from '../ui/stat-panel';
import {
  statActionClass,
  statCoverClass,
  teamMenuItemClass
} from '../ui/styles';

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

/** Faces shown on the "active members" cell. */
const ACTIVE_FACES = 5;

/** Suspended accounts loaded for "reactivate all" (the API's page limit). */
const SUSPENDED_LIMIT = 100;

const personAvatarClass = 'size-[26px] text-[10px]';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type TeamStatsProps = {
  /** Status the list is filtered by: its cell shows it, and a click toggles it. */
  status?: TeamStatusFilter;
  onStatusChange: (status: TeamStatusFilter | undefined) => void;
  actions: TeamActions;
};

/** The team at a glance. Each figure filters the list below and offers its shortcuts. */
export function TeamStats({ status, onStatusChange, actions }: TeamStatsProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const access = useTeamAccess();

  const summary = useMembersSummary();
  const activeFaces = useMembersPreview({ status: 'ACTIVE' }, ACTIVE_FACES);
  const suspendedList = useMembersPreview(
    { status: 'SUSPENDED' },
    SUSPENDED_LIMIT
  );
  const invitations = useInvitations();

  const loading = summary.isPending;
  const active = summary.data?.active ?? 0;
  const invited = summary.data?.invited ?? 0;
  const suspended = summary.data?.suspended ?? 0;
  const total = active + suspended;

  const pending = (invitations.data ?? []).filter((i) => !i.isExpired);
  const resendable = pending.filter((i) => access.canManage(i.role));
  const latestInvitation = pending[0];

  const suspendedMembers = suspendedList.data?.nodes ?? [];
  const reactivable = suspendedMembers.filter((m) =>
    access.canManage(m.role, m.userId)
  );
  const firstSuspended = suspendedMembers[0];

  const canInvite = access.assignable.length > 0;
  const openInvite = () =>
    void navigate({
      to: '/team',
      search: (prev) => ({ ...prev, invite: true })
    });

  /** A cell toggles its own status filter. */
  const toggle = (target: TeamStatusFilter) => ({
    filtered: status === target,
    cover: (
      <button
        type="button"
        aria-pressed={status === target}
        aria-label={t('team.stats.filterBy', {
          status: t(`team.status.${target}`)
        })}
        onClick={() => onStatusChange(status === target ? undefined : target)}
        data-stat-cover
        className={statCoverClass}
      />
    )
  });

  const show = (target: TeamStatusFilter, label: string) => (
    <MenuItem icon={<Eye />} onSelect={() => onStatusChange(target)}>
      {label}
    </MenuItem>
  );

  const invite = canInvite && (
    <MenuItem icon={<Plus />} onSelect={openInvite}>
      {t('team.invite')}
    </MenuItem>
  );

  return (
    <StatPanel label={t('team.stats.label')}>
      {/* Active members */}
      <StatCell
        {...toggle('ACTIVE')}
        label={t('team.stats.active', { count: active })}
        dot="bg-emerald-500"
        loading={loading}
        value={active}
        suffix={t('team.stats.ofTotal', { count: total })}
        menu={show('ACTIVE', t('team.stats.showActive'))}
        footer={
          <AvatarStack
            people={(activeFaces.data?.nodes ?? []).map((m) => ({
              id: m.userId,
              name: m.name
            }))}
            extra={Math.max(0, active - ACTIVE_FACES)}
          />
        }
      />

      {/* Pending invitations */}
      <StatCell
        {...toggle('INVITED')}
        label={t('team.stats.invited', { count: invited })}
        dot="bg-blue-500"
        loading={loading}
        value={invited}
        menu={
          <>
            {show('INVITED', t('team.stats.showInvitations'))}
            {resendable.length > 0 && (
              <MenuItem
                icon={<RefreshCw />}
                disabled={actions.resendingAll}
                onSelect={() => actions.resendAll(resendable)}
              >
                {t('team.stats.resendAll')}
              </MenuItem>
            )}
            {invite}
          </>
        }
        footer={
          latestInvitation ? (
            <StatPerson
              avatar={
                <MemberAvatar
                  id={latestInvitation.id}
                  name={latestInvitation.email}
                  tone="tinted"
                  className={personAvatarClass}
                />
              }
              name={latestInvitation.email}
              detail={t('team.stats.sent', {
                when: formatElapsed(t, latestInvitation.createdAt, true)
              })}
              action={
                access.canManage(latestInvitation.role) && (
                  <button
                    type="button"
                    className={statActionClass}
                    disabled={actions.resendingId === latestInvitation.id}
                    onClick={() => actions.resend(latestInvitation)}
                  >
                    {t('team.stats.resend')}
                  </button>
                )
              }
            />
          ) : (
            !invitations.isPending && (
              <EmptyLine
                text={t('team.stats.noInvitation')}
                action={
                  canInvite && (
                    <button
                      type="button"
                      className={statActionClass}
                      onClick={openInvite}
                    >
                      {t('team.stats.inviteShort')}
                    </button>
                  )
                }
              />
            )
          )
        }
      />

      {/* Suspended accounts */}
      <StatCell
        {...toggle('SUSPENDED')}
        label={t('team.stats.suspended', { count: suspended })}
        dot="bg-orange-500"
        loading={loading}
        value={suspended}
        menu={
          <>
            {show('SUSPENDED', t('team.stats.showSuspended'))}
            {reactivable.length > 0 && (
              <MenuItem
                icon={<LockOpen />}
                onSelect={() =>
                  actions.request({
                    type: 'bulk',
                    operation: { type: 'reactivate' },
                    rows: reactivable.map(memberRow)
                  })
                }
              >
                {t('team.stats.reactivateAll')}
              </MenuItem>
            )}
          </>
        }
        footer={
          firstSuspended ? (
            <StatPerson
              avatar={
                <MemberAvatar
                  id={firstSuspended.userId}
                  name={firstSuspended.name}
                  tone="tinted"
                  className={personAvatarClass}
                />
              }
              name={firstSuspended.name}
              detail={
                firstSuspended.lastLoginAt
                  ? t('team.stats.seen', {
                      when: formatElapsed(t, firstSuspended.lastLoginAt, true)
                    })
                  : t('team.activity.never')
              }
              action={
                access.canManage(
                  firstSuspended.role,
                  firstSuspended.userId
                ) && (
                  <button
                    type="button"
                    className={statActionClass}
                    onClick={() =>
                      actions.request({
                        type: 'reactivate',
                        member: firstSuspended
                      })
                    }
                  >
                    {t('team.actions.reactivate')}
                  </button>
                )
              }
            />
          ) : (
            !suspendedList.isPending && (
              <EmptyLine
                text={t('team.stats.allActive')}
                icon={
                  <CircleCheck
                    aria-hidden
                    className="size-4 text-emerald-500"
                  />
                }
              />
            )
          )
        }
      />

      {/* Roles */}
      <StatCell
        label={t('team.stats.roles')}
        loading={loading}
        value={total}
        suffix={t('team.stats.members', { count: total })}
        cover={
          <Link
            to="/team/roles"
            aria-label={t('team.stats.showRoles')}
            data-stat-cover
            className={statCoverClass}
          />
        }
        menu={
          <>
            <MenuItem
              icon={<ShieldCheck />}
              onSelect={() => void navigate({ to: '/team/roles' })}
            >
              {t('team.stats.showRoles')}
            </MenuItem>
            {invite}
          </>
        }
        footer={
          summary.data &&
          total > 0 && (
            <RoleDistribution byRole={summary.data.byRole} total={total} />
          )
        }
      />
    </StatPanel>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Parts                                   */
/* -------------------------------------------------------------------------- */

function MenuItem({
  icon,
  disabled,
  onSelect,
  children
}: {
  icon: ReactNode;
  disabled?: boolean;
  onSelect: () => void;
  children: ReactNode;
}) {
  return (
    <DropdownMenuItem
      className={teamMenuItemClass}
      disabled={disabled}
      onSelect={onSelect}
    >
      {icon}
      {children}
    </DropdownMenuItem>
  );
}

function EmptyLine({
  text,
  icon,
  action
}: {
  text: string;
  icon?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="flex min-h-[30px] items-center gap-2.5">
      {icon}
      <span className="min-w-0 flex-1 truncate text-[12.5px] text-muted-foreground">
        {text}
      </span>
      {action}
    </div>
  );
}

/** Proportional bar of the roles, with its legend. */
function RoleDistribution({
  byRole,
  total
}: {
  byRole: MembersSummary['byRole'];
  total: number;
}) {
  const { t } = useTranslation();
  const roles = WORKSPACE_ROLES.filter((role) => byRole[role] > 0);

  return (
    <div>
      <div
        role="img"
        aria-label={roles
          .map((role) => `${byRole[role]} ${t(`team.roles.${role}`)}`)
          .join(', ')}
        className="flex h-1.5 gap-[3px]"
      >
        {roles.map((role) => (
          <span
            key={role}
            className={cn(
              'min-w-1.5 basis-0 rounded-full',
              ROLE_STYLES[role].segment
            )}
            style={{ flexGrow: byRole[role] / total }}
          />
        ))}
      </div>
      <ul
        aria-hidden
        className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-muted-foreground"
      >
        {roles.map((role) => (
          <li key={role} className="inline-flex items-center gap-1.5">
            <span
              className={cn('size-2 rounded-[2px]', ROLE_STYLES[role].segment)}
            />
            <span className="tabular-nums">{byRole[role]}</span>
            {t(`team.roles.${role}`)}
          </li>
        ))}
      </ul>
    </div>
  );
}
