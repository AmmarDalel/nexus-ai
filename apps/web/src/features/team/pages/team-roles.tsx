/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Check, Minus } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  PERMISSIONS,
  ROLE_PERMISSIONS,
  WORKSPACE_ROLES,
  can,
  type WorkspaceRole
} from '@nexus/shared';
import { Skeleton, cn } from '@shared/components/ui';
import { useMembersPreview, useMembersSummary } from '../api/members';
import { AvatarStack } from '../components/ui/avatar-stack';
import { StatPanel } from '../components/ui/stat-panel';
import {
  statCardClass,
  statCardInteractiveClass,
  statCoverClass
} from '../components/ui/styles';
import { PERMISSION_META, ROLE_STYLES } from '../constants';

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

/** Faces shown on a role cell, then "+N". */
const ROLE_FACES = 4;

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

/**
 * The fixed roles and what each one may do. Read from the shared permission matrix: the same one
 * the API enforces, so this page can never promise an access the server would refuse.
 */
export default function TeamRolesPage() {
  const { t } = useTranslation();

  return (
    <div className="grid gap-[30px]">
      <StatPanel label={t('team.roleCards.label')}>
        {WORKSPACE_ROLES.map((role) => (
          <RoleCell key={role} role={role} />
        ))}
      </StatPanel>

      <section
        aria-labelledby="role-matrix-title"
        className="overflow-hidden rounded-[18px] border bg-card shadow-[0_1px_2px_rgb(9_20_17/0.03),0_10px_30px_-24px_rgb(9_50_44/0.3)]"
      >
        <header className="p-6 pb-5">
          <h2 id="role-matrix-title" className="text-[16px] font-semibold">
            {t('team.matrix.title')}
          </h2>
          <p className="mt-1 text-[13px] text-muted-foreground">
            {t('team.matrix.description')}
          </p>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-[13.5px]">
            <thead className="bg-muted/50">
              <tr>
                <th
                  scope="col"
                  className="h-11 ps-6 text-start text-[12.5px] font-medium text-muted-foreground"
                >
                  {t('team.matrix.feature')}
                </th>
                {WORKSPACE_ROLES.map((role) => (
                  <th
                    key={role}
                    scope="col"
                    className="h-11 w-[150px] text-center text-[12.5px] font-semibold"
                  >
                    {t(`team.roles.${role}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((permission) => {
                const { icon: Icon, label } = PERMISSION_META[permission];
                return (
                  <tr
                    key={permission}
                    className="h-[46px] border-t border-border/70 transition-colors hover:bg-muted/30"
                  >
                    <th scope="row" className="ps-6 text-start font-normal">
                      <span className="flex items-center gap-3">
                        <span
                          aria-hidden
                          className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-muted text-muted-foreground"
                        >
                          <Icon className="size-3.5" />
                        </span>
                        {t(`team.permissions.${label}`)}
                      </span>
                    </th>
                    {WORKSPACE_ROLES.map((role) => (
                      <td key={role} className="text-center">
                        {can(role, permission) ? (
                          <span
                            role="img"
                            aria-label={t('team.matrix.allowed')}
                            className="inline-grid size-6 place-items-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                          >
                            <Check
                              aria-hidden
                              className="size-3.5 stroke-[2.5]"
                            />
                          </span>
                        ) : (
                          <span
                            role="img"
                            aria-label={t('team.matrix.denied')}
                            className="inline-grid size-6 place-items-center text-muted-foreground/60"
                          >
                            <Minus aria-hidden className="size-3.5" />
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                  Role cell                                 */
/* -------------------------------------------------------------------------- */

/** A role: who holds it and how much of the platform it opens. Leads to its members. */
function RoleCell({ role }: { role: WorkspaceRole }) {
  const { t } = useTranslation();
  const summary = useMembersSummary();
  const faces = useMembersPreview({ role }, ROLE_FACES);

  const style = ROLE_STYLES[role];
  const count = summary.data?.byRole[role] ?? 0;
  const granted = ROLE_PERMISSIONS[role].length;
  const label = t(`team.roles.${role}`);

  return (
    <div
      className={cn(statCardClass, statCardInteractiveClass, 'px-5 py-[18px]')}
    >
      <Link
        to="/team"
        search={{ role }}
        aria-label={t('team.roleCards.showMembers', { role: label })}
        data-stat-cover
        className={statCoverClass}
      />
      <ArrowUpRight
        aria-hidden
        className="absolute end-4 top-4 size-4 text-muted-foreground opacity-0 transition-opacity group-hover/stat:opacity-100 rtl:-scale-x-100"
      />

      <p className="flex items-center gap-2 text-[13px] font-medium">
        <span aria-hidden className={cn('size-2 rounded-full', style.dot)} />
        {label}
      </p>

      <div className="mt-2.5 flex min-h-8 items-center justify-between gap-3">
        {summary.isPending ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <p className="flex items-baseline gap-1.5">
            <span className="text-[28px] leading-8 font-semibold tracking-[-0.84px] tabular-nums">
              {count}
            </span>
            <span className="text-[14px]">
              {t('team.roleCards.members', { count })}
            </span>
          </p>
        )}
        <AvatarStack
          people={(faces.data?.nodes ?? []).map((m) => ({
            id: m.userId,
            name: m.name
          }))}
          extra={Math.max(0, count - ROLE_FACES)}
          itemClassName="size-[26px] text-[9.5px]"
        />
      </div>

      <div
        role="img"
        aria-label={t('team.roleCards.permissions', {
          count: granted,
          total: PERMISSIONS.length
        })}
        className="mt-4 flex gap-0.5"
      >
        {PERMISSIONS.map((permission, index) => (
          <span
            key={permission}
            className={cn(
              'h-2 flex-1 rounded-[2px]',
              index < granted ? style.segment : 'bg-foreground/8'
            )}
          />
        ))}
      </div>
      <p aria-hidden className="mt-2 text-[12.5px] text-muted-foreground">
        {t('team.roleCards.permissions', {
          count: granted,
          total: PERMISSIONS.length
        })}
      </p>
    </div>
  );
}
