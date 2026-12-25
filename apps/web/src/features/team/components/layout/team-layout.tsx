/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { getRouteApi, Link, Outlet } from '@tanstack/react-router';
import {
  BriefcaseBusiness,
  CreditCard,
  Plus,
  ShieldCheck,
  Users
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { can } from '@nexus/shared';
import {
  Button,
  cn,
  tabListClass,
  tabTriggerClass
} from '@shared/components/ui';
import { Head } from '@shared/components/seo';
import { useStore } from '@shared/store';
import { InviteMembersDialog } from '../dialogs/invite-members-dialog';

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_dashboard/team/_sections');

/**
 * "Team and access": shared header, section tabs and the invitation dialog.
 * The dialog is driven by the URL (`?invite=true`): the global search and links can open it.
 */
export function TeamLayout() {
  const { t } = useTranslation();
  const { invite } = route.useSearch();
  const navigate = route.useNavigate();
  const role = useStore((s) => s.session?.role);
  const managesWorkspace = can(role, 'workspace:manage');

  const setInviting = (open: boolean) =>
    void navigate({
      search: (prev) => ({ ...prev, invite: open || undefined }),
      replace: true
    });

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Head title={t('team.title')} />

      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[24px] leading-tight font-semibold tracking-[-0.36px]">
            {t('team.title')}
          </h1>
          <p className="mt-1 max-w-2xl text-[14px] text-muted-foreground">
            {t('team.description')}
          </p>
        </div>
        <Button
          className="h-[38px] gap-2 rounded-[9px] px-3.5 text-[13.5px] font-medium shadow-none"
          onClick={() => setInviting(true)}
        >
          <Plus aria-hidden className="size-4" />
          {t('team.invite')}
        </Button>
      </header>

      <nav
        aria-label={t('team.sections.label')}
        className={cn(tabListClass, 'mt-6')}
      >
        <Link
          to="/team"
          activeOptions={{ exact: true, includeSearch: false }}
          className={tabTriggerClass}
        >
          <Users aria-hidden />
          {t('team.sections.members')}
        </Link>
        {managesWorkspace && (
          <Link to="/team/workspace" className={tabTriggerClass}>
            <BriefcaseBusiness aria-hidden />
            {t('team.sections.workspace')}
          </Link>
        )}
        <Link to="/team/roles" className={tabTriggerClass}>
          <ShieldCheck aria-hidden />
          {t('team.sections.roles')}
        </Link>
        {managesWorkspace && (
          <Link to="/team/plan" className={tabTriggerClass}>
            <CreditCard aria-hidden />
            {t('team.sections.plan')}
          </Link>
        )}
      </nav>

      <div className="mt-6">
        <Outlet />
      </div>

      <InviteMembersDialog open={!!invite} onOpenChange={setInviting} />
    </div>
  );
}
