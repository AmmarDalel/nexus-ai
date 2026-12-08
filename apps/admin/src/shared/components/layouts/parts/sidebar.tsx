/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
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

/** Barre latérale : sections repliables en icônes, lien actif mis en évidence. */
export function Sidebar({ sections, footer }: SidebarProps) {
  const { t } = useTranslation();
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-screen shrink-0 flex-col border-r bg-sidebar transition-[width] duration-200 md:flex',
        collapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      <div
        className={cn(
          'flex h-16 items-center px-4',
          collapsed ? 'justify-center' : 'justify-between'
        )}
      >
        <Link to="/" aria-label="Console Nexus AI">
          <AppLogo withLabel={!collapsed} label="Console Nexus AI" />
        </Link>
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

      <div className="space-y-2 border-t p-3">
        {!collapsed && footer}
        <button
          type="button"
          onClick={toggle}
          className={cn(
            'flex h-9 w-full items-center gap-3 rounded-lg px-3 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground',
            collapsed && 'justify-center px-0'
          )}
          aria-label={collapsed ? t('nav.expand') : t('nav.collapse')}
        >
          {collapsed ? (
            <PanelLeftOpen className="size-[18px]" />
          ) : (
            <PanelLeftClose className="size-[18px]" />
          )}
          {!collapsed && t('nav.collapse')}
        </button>
      </div>
    </aside>
  );
}
