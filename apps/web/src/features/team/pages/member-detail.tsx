/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link, getRouteApi, useNavigate } from '@tanstack/react-router';
import {
  AlertCircle,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  History,
  Info,
  Lock,
  LockOpen,
  ShieldCheck,
  Trash2,
  UserRound,
  UserX,
  X
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  ERRORS,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  type WorkspaceMemberItem
} from '@nexus/shared';
import {
  Button,
  EmptyState,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  cn
} from '@shared/components/ui';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { Head } from '@shared/components/seo';
import { getApiErrorCode } from '@shared/helpers/error-message.helper';
import { formatLongDate } from '@shared/helpers/format.helper';
import { useMember } from '../api/members';
import { RoleBadge, StatusBadge, YouBadge } from '../components/ui/badges';
import { MemberActivity } from '../components/members/member-activity';
import { PERMISSION_META } from '../constants';
import { formatElapsed } from '../helpers/elapsed.helper';
import { useTeamAccess } from '../hooks/use-team-access';
import { useTeamActions, type TeamActions } from '../hooks/use-team-actions';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_dashboard/team/members/$memberId');

const cardClass =
  'rounded-[18px] border bg-card shadow-[0_1px_2px_rgb(9_20_17/0.03),0_10px_30px_-24px_rgb(9_50_44/0.3)]';

const headerButtonClass =
  'h-[34px] gap-2 rounded-[10px] px-3.5 text-[12.5px] font-medium shadow-none [&_svg]:size-3.5';

export default function MemberDetailPage() {
  const { t } = useTranslation();
  const { memberId } = route.useParams();
  const navigate = useNavigate();
  const { data: member, isPending, error, refetch } = useMember(memberId);
  const actions = useTeamActions({
    // A removed member has no page anymore.
    onDone: (action) => {
      if (action.type === 'remove')
        void navigate({ to: '/team', replace: true });
    }
  });

  const notFound = getApiErrorCode(error) === ERRORS.member.memberNotFound.code;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Head title={member?.name ?? t('team.title')} />
      <Link
        to="/team"
        className="mb-5 inline-flex items-center gap-1.5 rounded-sm text-[13px] font-medium text-muted-foreground outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
        {t('team.detail.back')}
      </Link>

      {member ? (
        <MemberView member={member} actions={actions} />
      ) : isPending ? (
        <Skeleton className="h-[140px] w-full rounded-[18px]" />
      ) : (
        <EmptyState
          icon={notFound ? <UserX /> : <AlertCircle />}
          title={
            notFound
              ? t('team.detail.notFound.title')
              : t('team.loadError.title')
          }
          description={
            notFound
              ? t('team.detail.notFound.description')
              : t('team.loadError.description')
          }
          action={
            notFound ? (
              <Button asChild variant="outline" size="sm">
                <Link to="/team">{t('team.detail.notFound.back')}</Link>
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refetch()}
              >
                {t('common.retry')}
              </Button>
            )
          }
        />
      )}
      {actions.element}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Member                                   */
/* -------------------------------------------------------------------------- */

function MemberView({
  member,
  actions
}: {
  member: WorkspaceMemberItem;
  actions: TeamActions;
}) {
  const { t } = useTranslation();
  const access = useTeamAccess();
  const isSelf = access.isSelf(member.userId);
  const manageable = access.canManage(member.role, member.userId);
  const suspended = member.status === 'SUSPENDED';
  const granted = ROLE_PERMISSIONS[member.role];

  return (
    <div className="grid gap-5">
      <section className={cn(cardClass, 'p-7')}>
        <div className="flex flex-wrap items-center gap-5">
          <MemberAvatar
            id={member.userId}
            name={member.name}
            tone="tinted"
            className="size-16 text-[20px]"
          />
          <div className="grid min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="truncate text-[21px] leading-tight font-bold tracking-[-0.21px]">
                {member.name}
              </h1>
              <StatusBadge status={member.status} />
              {isSelf && <YouBadge />}
            </div>
            <p className="mt-1 truncate text-[13.5px] text-muted-foreground">
              <bdi>{member.email}</bdi>
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <RoleBadge
                role={member.role}
                className="h-6 px-[9px] text-[12px]"
              />
              <span className="inline-flex h-6 items-center gap-1.5 rounded-[7px] border bg-muted/50 px-[9px] text-[12px] text-muted-foreground">
                <CalendarDays aria-hidden className="size-3" />
                {t('team.detail.memberSince', {
                  date: formatLongDate(member.joinedAt)
                })}
              </span>
            </div>
          </div>

          {manageable && (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className={headerButtonClass}
                onClick={() => actions.request({ type: 'changeRole', member })}
              >
                <ShieldCheck aria-hidden />
                {t('team.actions.changeRole')}
              </Button>
              <Button
                variant="outline"
                className={headerButtonClass}
                onClick={() =>
                  actions.request({
                    type: suspended ? 'reactivate' : 'suspend',
                    member
                  })
                }
              >
                {suspended ? <LockOpen aria-hidden /> : <Lock aria-hidden />}
                {suspended
                  ? t('team.actions.reactivate')
                  : t('team.actions.suspend')}
              </Button>
              <Button
                variant="outline"
                className={cn(
                  headerButtonClass,
                  'text-destructive hover:bg-destructive/10 hover:text-destructive'
                )}
                onClick={() => actions.request({ type: 'remove', member })}
              >
                <Trash2 aria-hidden />
                {t('team.confirm.remove.confirm')}
              </Button>
            </div>
          )}
        </div>
      </section>

      {suspended && (
        <Note
          tone="warning"
          icon={<Lock />}
          title={t('team.detail.suspendedTitle')}
        >
          {t('team.detail.suspendedDescription')}
        </Note>
      )}
      {isSelf && (
        <Note tone="info" icon={<Info />}>
          {t('team.detail.selfNote')}
        </Note>
      )}

      <Tabs defaultValue="info" className="mt-3 grid gap-5">
        <TabsList aria-label={t('team.detail.tabs.label')}>
          <TabsTrigger value="info">
            <UserRound aria-hidden />
            {t('team.detail.tabs.info')}
          </TabsTrigger>
          <TabsTrigger value="permissions">
            <ShieldCheck aria-hidden />
            {t('team.detail.tabs.permissions')}
            <span className="ms-1 text-[11px] font-semibold text-muted-foreground tabular-nums">
              {granted.length}
            </span>
          </TabsTrigger>
          <TabsTrigger value="activity">
            <History aria-hidden />
            {t('team.detail.tabs.activity')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="info" className={cn(cardClass, 'p-6')}>
          <PaneHeader
            title={t('team.detail.info.title')}
            description={t('team.detail.info.description')}
          />
          <div className="mt-5 grid items-start gap-5 lg:grid-cols-2">
            <InfoGroup
              title={t('team.detail.info.profile')}
              rows={[
                [t('team.detail.info.name'), member.name],
                [
                  t('team.detail.info.email'),
                  <bdi key="email">{member.email}</bdi>
                ],
                [
                  t('team.detail.info.joinedAt'),
                  formatLongDate(member.joinedAt)
                ]
              ]}
            />
            <InfoGroup
              title={t('team.detail.info.access')}
              rows={[
                [
                  t('team.detail.info.role'),
                  <RoleBadge key="role" role={member.role} />
                ],
                [
                  t('team.detail.info.signInMethod'),
                  t('team.detail.info.password')
                ],
                [
                  t('team.detail.info.lastActivity'),
                  member.lastLoginAt
                    ? formatElapsed(t, member.lastLoginAt)
                    : t('team.activity.never')
                ]
              ]}
            />
          </div>
        </TabsContent>

        <TabsContent value="permissions" className={cn(cardClass, 'p-6')}>
          <PermissionsPane member={member} />
        </TabsContent>

        <TabsContent value="activity" className={cn(cardClass, 'p-6')}>
          <PaneHeader
            title={t('team.detail.activity.title')}
            description={t('team.detail.activity.description')}
          />
          <MemberActivity memberId={member.id} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                 Permissions                                */
/* -------------------------------------------------------------------------- */

function PermissionsPane({ member }: { member: WorkspaceMemberItem }) {
  const { t } = useTranslation();
  const granted = ROLE_PERMISSIONS[member.role];
  const excluded = PERMISSIONS.filter((p) => !granted.includes(p));

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PaneHeader
          title={t('team.detail.permissions.title')}
          description={t('team.detail.permissions.description', {
            role: t(`team.roles.${member.role}`),
            count: granted.length,
            total: PERMISSIONS.length
          })}
        />
        <Link
          to="/team/roles"
          className="inline-flex items-center gap-1.5 rounded-sm text-[14px] font-semibold text-primary outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          {t('team.detail.permissions.compare')}
          <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
        </Link>
      </div>

      <ul className="mt-5 grid gap-x-6 sm:grid-cols-2">
        {granted.map((permission) => (
          <li
            key={permission}
            className="flex items-center gap-3 border-b border-border/70 py-3 text-[14px]"
          >
            <span
              aria-hidden
              className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
            >
              <Check className="size-3.5 stroke-[2.5]" />
            </span>
            {t(`team.permissions.${PERMISSION_META[permission].label}`)}
          </li>
        ))}
      </ul>

      {excluded.length > 0 && (
        <details className="group mt-5 rounded-xl border bg-muted/30">
          <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl px-4 py-3 text-[14px] font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
            <ChevronRight
              aria-hidden
              className="size-4 text-muted-foreground transition-transform group-open:rotate-90 rtl:rotate-180 rtl:group-open:rotate-90"
            />
            {t('team.detail.permissions.excluded')}
            <span className="rounded-md bg-muted px-1.5 text-[12px] font-semibold text-muted-foreground tabular-nums">
              {excluded.length}
            </span>
          </summary>
          <ul className="grid gap-x-6 px-4 pb-2 sm:grid-cols-2">
            {excluded.map((permission) => (
              <li
                key={permission}
                className="flex items-center gap-3 border-t border-border/70 py-3 text-[14px] text-muted-foreground"
              >
                <span
                  aria-hidden
                  className="grid size-6 shrink-0 place-items-center rounded-full bg-muted"
                >
                  <X className="size-3.5" />
                </span>
                {t(`team.permissions.${PERMISSION_META[permission].label}`)}
              </li>
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Parts                                   */
/* -------------------------------------------------------------------------- */

function PaneHeader({
  title,
  description
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-[14px] font-semibold">{title}</h2>
      <p className="mt-1 text-[13px] text-muted-foreground">{description}</p>
    </div>
  );
}

function InfoGroup({
  title,
  rows
}: {
  title: string;
  rows: [label: string, value: ReactNode][];
}) {
  return (
    <section className="overflow-hidden rounded-[14px] border">
      <h3 className="border-b bg-muted/40 px-[18px] py-3 text-[13px] font-semibold">
        {title}
      </h3>
      <dl className="px-[18px]">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="grid min-h-[50px] grid-cols-[minmax(0,170px)_minmax(0,1fr)] items-center gap-4 border-b border-border/70 py-2 last:border-0"
          >
            <dt className="text-[13px] text-muted-foreground">{label}</dt>
            <dd className="min-w-0 truncate text-[13.5px] font-medium">
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Note({
  tone,
  icon,
  title,
  children
}: {
  tone: 'warning' | 'info';
  icon: ReactNode;
  title?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="note"
      className={cn(
        'flex items-start gap-3 rounded-[12px] border px-4 py-3.5 text-[13.5px] [&>svg]:mt-0.5 [&>svg]:size-[18px] [&>svg]:shrink-0',
        tone === 'warning'
          ? 'border-orange-500/25 bg-orange-500/[0.06] text-orange-900 dark:text-orange-200'
          : 'border-primary/20 bg-primary/[0.05] text-foreground'
      )}
    >
      {icon}
      <p>
        {title && <b className="me-1.5 font-semibold">{title}</b>}
        {children}
      </p>
    </div>
  );
}
