/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { PanelLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AppLogo } from '@shared/components/brand/app-logo';
import type { NavSection } from '@shared/constants/navigation';
import { useStore } from '@shared/store';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type SidebarProps = {
  sections: NavSection[];
  footer?: ReactNode;
};

const FOCUS_RING =
  'outline-none focus-visible:ring-3 focus-visible:ring-ring/50';

/** Panel icon, mirrored in RTL where the sidebar moves to the right. */
const PanelIcon = ({ className }: { className?: string }) => (
  <PanelLeft
    aria-hidden
    className={cn('size-[18px] rtl:-scale-x-100', className)}
  />
);

/**
 * Collapsible sidebar.
 * Expanded: logo with the collapse button next to it.
 * Collapsed: the logo icon becomes the expand button (panel icon on hover / focus).
 */
export function Sidebar({ sections, footer }: SidebarProps) {
  const { t } = useTranslation();
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);
  const toggleLabel = collapsed ? t('nav.expand') : t('nav.collapse');

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-e bg-sidebar transition-[width] duration-200 md:flex',
        collapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      <div
        className={cn(
          'flex h-16 shrink-0 items-center',
          collapsed ? 'justify-center' : 'justify-between ps-4 pe-3'
        )}
      >
        {collapsed ? (
          <button
            type="button"
            onClick={toggle}
            aria-label={toggleLabel}
            aria-expanded={false}
            title={toggleLabel}
            className={cn(
              'group relative grid size-10 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-muted',
              FOCUS_RING
            )}
          >
            <AppLogo
              variant="icon"
              className="transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
            />
            <PanelIcon className="absolute text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
          </button>
        ) : (
          <>
            <Link to="/" className={cn('rounded-md', FOCUS_RING)}>
              <AppLogo />
            </Link>
            <button
              type="button"
              onClick={toggle}
              aria-label={toggleLabel}
              aria-expanded
              title={toggleLabel}
              className={cn(
                'grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                FOCUS_RING
              )}
            >
              <PanelIcon />
            </button>
          </>
        )}
      </div>

      <nav
        className="flex-1 space-y-6 overflow-y-auto px-3 py-3"
        aria-label="Navigation"
      >
        {sections.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                {t(section.label)}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    title={collapsed ? t(item.label) : undefined}
                    className={cn(
                      'flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                      FOCUS_RING,
                      collapsed && 'justify-center px-0'
                    )}
                    activeProps={{
                      className:
                        'bg-sidebar-accent !text-sidebar-accent-foreground'
                    }}
                  >
                    <item.icon className="size-[18px] shrink-0" />
                    {!collapsed && (
                      <span className="truncate">{t(item.label)}</span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      {footer && !collapsed && <div className="border-t p-3">{footer}</div>}
    </aside>
  );
}
