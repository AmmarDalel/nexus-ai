/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Outlet } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { NAVIGATION } from '@shared/constants/navigation';
import { useSession } from '@shared/hooks/use-session';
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
  if (!session) return null;

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar
        sections={NAVIGATION}
        footer={
          <p className="flex items-center gap-2 rounded-xl border bg-background p-3 text-xs text-muted-foreground">
            <ShieldCheck className="size-4 text-primary" />{' '}
            {t('nav.platformAdmin')}
          </p>
        }
      />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-end gap-1.5 border-b bg-background/85 px-4 backdrop-blur sm:px-6">
          <LanguageSwitch />
          <ThemeToggle />
          <div className="mx-1.5 h-6 w-px bg-border" aria-hidden />
          <UserMenu
            name={session.admin.name}
            email={session.admin.email}
            subtitle={t('nav.platformAdmin')}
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
