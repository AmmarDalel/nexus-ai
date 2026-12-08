/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Outlet } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { PLAN_META } from '@nexus/shared';
import { Badge } from '@shared/components/ui';
import { navigationFor } from '@shared/constants/navigation';
import { useSession } from '@shared/hooks/use-session';
import { NotificationsBell } from '@features/notifications/components/notifications-bell';
import { useInboxRealtime } from '@features/inbox/hooks/use-inbox-realtime';
import { LanguageSwitch } from './parts/language-switch';
import { Sidebar } from './parts/sidebar';
import { ThemeToggle } from './parts/theme-toggle';
import { UserMenu } from './parts/user-menu';

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

const DashboardLayout = () => {
  const { t } = useTranslation();
  const session = useSession();
  // Une seule connexion temps réel pour toute l'application (Inbox, notifications).
  useInboxRealtime();

  if (!session) return null;
  const { tenant, user, role, permissions } = session;

  const workspaceCard = (
    <div className="rounded-xl border bg-background p-3">
      <p className="truncate text-[13px] font-semibold">{tenant.name}</p>
      <div className="mt-1.5 flex items-center gap-1.5">
        <Badge>{PLAN_META[tenant.plan].label}</Badge>
        {tenant.status === 'TRIAL' && (
          <Badge variant="info">{t('nav.trial')}</Badge>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar sections={navigationFor(permissions)} footer={workspaceCard} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-end gap-1.5 border-b bg-background/85 px-4 backdrop-blur sm:px-6">
          <LanguageSwitch />
          <ThemeToggle />
          <NotificationsBell />
          <div className="mx-1.5 h-6 w-px bg-border" aria-hidden />
          <UserMenu
            name={user.name}
            email={user.email}
            subtitle={t(`roles.${role}`)}
          />
        </header>
        <main className="flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
