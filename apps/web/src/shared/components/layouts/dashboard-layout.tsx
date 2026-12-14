/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Outlet } from '@tanstack/react-router';
import { useSessionGuard } from '@shared/hooks/use-session-guard';
import { GlobalSearch } from './parts/global-search/global-search';
import { LanguageSwitch } from './parts/language-switch';
import { MobileNav } from './parts/mobile-nav';
import { Sidebar } from './parts/sidebar';
import { topBarControlClass, topBarDividerClass } from './parts/styles';
import { ThemeToggle } from './parts/theme-toggle';
import { UserMenu } from './parts/user-menu';

/* -------------------------------------------------------------------------- */
/*                                   Layout                                   */
/* -------------------------------------------------------------------------- */

const DashboardLayout = () => {
  useSessionGuard();

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-[84px] shrink-0 items-center gap-2.5 bg-background/85 px-4 backdrop-blur sm:px-6 lg:px-7">
          <GlobalSearch className="me-auto flex-1 sm:max-w-[440px]" />
          <LanguageSwitch
            className={`${topBarControlClass} gap-1.5 px-3.5 text-[13px] font-semibold`}
          />
          <ThemeToggle className={`${topBarControlClass} size-[42px]`} />
          <span aria-hidden className={topBarDividerClass} />
          <UserMenu />
        </header>
        {/* On phones, room for the floating MobileNav: 68px bar + 10px gap + breathing space. */}
        <main className="flex-1 pb-[calc(92px+env(safe-area-inset-bottom))] md:pb-0">
          <Outlet />
        </main>
      </div>
      <MobileNav />
    </div>
  );
};

export default DashboardLayout;
