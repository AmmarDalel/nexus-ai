/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { useVisibleNavigation } from '@shared/hooks/use-visible-navigation';
import { cn } from '@lib/utils';
import { navFocusClass, topBarSurfaceClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/**
 * Phones: the sidebar becomes a floating bar at the bottom of the screen, within thumb reach
 * (design v2, max-width 760px). Every page stays one tap away; the bar scrolls sideways when the
 * entries no longer fit. The layout reserves its height.
 */
export function MobileNav() {
  const { t } = useTranslation();
  const items = useVisibleNavigation().flatMap((section) => section.items);

  return (
    <nav
      aria-label={t('nav.label')}
      className="fixed inset-x-2.5 bottom-[calc(0.625rem+env(safe-area-inset-bottom))] z-30 md:hidden"
    >
      <ul
        className={cn(
          'flex h-[68px] gap-1 overflow-x-auto rounded-[22px] p-2 backdrop-blur-xl [scrollbar-width:none] supports-[backdrop-filter]:bg-card/85 [&::-webkit-scrollbar]:hidden',
          topBarSurfaceClass
        )}
      >
        {items.map((item) => (
          <li key={item.to} className="flex min-w-[68px] flex-1">
            <Link
              to={item.to}
              className={cn(
                'flex w-full flex-col items-center justify-center gap-1 rounded-[14px] px-2 text-muted-foreground transition-colors active:scale-[0.97] motion-reduce:transition-none',
                navFocusClass
              )}
              activeProps={{
                className: 'bg-sidebar-accent !text-sidebar-accent-foreground'
              }}
            >
              <item.icon aria-hidden className="size-5 shrink-0" />
              <span className="max-w-full truncate text-[11px] leading-none font-medium">
                {t(item.label)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
