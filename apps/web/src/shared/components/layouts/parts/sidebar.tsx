/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { PanelLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { SessionWorkspace } from '@nexus/shared';
import { AppLogo } from '@shared/components/brand/app-logo';
import { WorkspaceLogo } from '@shared/components/brand/workspace-logo';
import { APP_NAME } from '@shared/constants/brand';
import {
  DESKTOP_MEDIA_QUERY,
  useMediaQuery
} from '@shared/hooks/use-media-query';
import { useVisibleNavigation } from '@shared/hooks/use-visible-navigation';
import { useStore } from '@shared/store';
import { cn } from '@lib/utils';
import { navFocusClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Panel icon, mirrored in RTL where the sidebar moves to the right. */
const PanelIcon = ({ className }: { className?: string }) => (
  <PanelLeft
    aria-hidden
    className={cn('size-[18px] rtl:-scale-x-100', className)}
  />
);

type WorkspaceProps = { workspace: SessionWorkspace | undefined };

/**
 * Square mark of the header: the company logo (initials without one). The product icon only
 * stands in while there is no session, which the dashboard guard should never let happen.
 */
const HeaderMark = ({
  workspace,
  className
}: WorkspaceProps & { className?: string }) =>
  workspace ? (
    <WorkspaceLogo
      name={workspace.name}
      logoUrl={workspace.logoUrl}
      className={cn('size-8 rounded-[9px] text-xs', className)}
    />
  ) : (
    <AppLogo variant="icon" className={className} />
  );

/**
 * Sidebar from the tablet breakpoint up (phones get the MobileNav bar instead).
 * - Desktop: full width, collapsible to an icon rail; the choice is remembered.
 * - Tablet: always the icon rail, so the page keeps its width; the preference is left untouched.
 */
export function Sidebar() {
  const { t } = useTranslation();
  const sections = useVisibleNavigation();
  const isDesktop = useMediaQuery(DESKTOP_MEDIA_QUERY);
  const prefersCollapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);
  const workspace = useStore((s) => s.session?.workspace);
  const collapsed = !isDesktop || prefersCollapsed;

  return (
    <aside
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-e bg-sidebar transition-[width] duration-200 motion-reduce:transition-none md:flex',
        collapsed ? 'w-[72px]' : 'w-[248px]'
      )}
    >
      <div
        className={cn(
          'flex h-16 shrink-0 items-center',
          collapsed ? 'justify-center' : 'justify-between ps-4 pe-3'
        )}
      >
        {isDesktop ? (
          <SidebarToggle
            collapsed={collapsed}
            onToggle={toggle}
            workspace={workspace}
          />
        ) : (
          <Link
            to="/"
            aria-label={t('nav.home')}
            title={workspace?.name}
            className={cn(
              'grid size-10 place-items-center rounded-lg',
              navFocusClass
            )}
          >
            <HeaderMark workspace={workspace} />
          </Link>
        )}
      </div>

      <nav
        aria-label={t('nav.label')}
        className="flex-1 space-y-6 overflow-y-auto px-3 py-3 [scrollbar-width:thin]"
      >
        {sections.map((section, index) => (
          <div key={section.label}>
            {collapsed ? (
              // Without titles, a hairline keeps the sections apart.
              index > 0 && (
                <span aria-hidden className="mx-3 mb-2 block h-px bg-border" />
              )
            ) : (
              <p className="mb-1.5 px-3 text-[11px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                {t(section.label)}
              </p>
            )}
            <ul className="space-y-0.5">
              {section.items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    aria-label={collapsed ? t(item.label) : undefined}
                    title={collapsed ? t(item.label) : undefined}
                    className={cn(
                      'flex h-9 items-center gap-3 rounded-lg px-3 text-[13.5px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                      navFocusClass,
                      collapsed && 'justify-center px-0'
                    )}
                    activeProps={{
                      className:
                        'bg-sidebar-accent !text-sidebar-accent-foreground'
                    }}
                  >
                    <item.icon aria-hidden className="size-[18px] shrink-0" />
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
    </aside>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Parts                                    */
/* -------------------------------------------------------------------------- */

type SidebarToggleProps = WorkspaceProps & {
  collapsed: boolean;
  onToggle: () => void;
};

/**
 * Expanded: the workspace identity with the collapse button next to it.
 * Collapsed: the workspace mark becomes the expand button (panel icon on hover / focus).
 */
function SidebarToggle({ collapsed, onToggle, workspace }: SidebarToggleProps) {
  const { t } = useTranslation();
  const label = collapsed ? t('nav.expand') : t('nav.collapse');

  if (collapsed)
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded={false}
        title={label}
        className={cn(
          'group relative grid size-10 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-muted',
          navFocusClass
        )}
      >
        <HeaderMark
          workspace={workspace}
          className="transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0 motion-reduce:transition-none"
        />
        <PanelIcon className="absolute text-muted-foreground opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100" />
      </button>
    );

  return (
    <>
      <WorkspaceIdentity workspace={workspace} />
      <button
        type="button"
        onClick={onToggle}
        aria-label={label}
        aria-expanded
        title={label}
        className={cn(
          'grid size-8 cursor-pointer place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
          navFocusClass
        )}
      >
        <PanelIcon />
      </button>
    </>
  );
}

/**
 * Who the dashboard belongs to: company logo and name, product name underneath (design v2 `.bn`,
 * with the company first since it is what members recognise). Links home; the full name shows on
 * hover when it is truncated.
 */
function WorkspaceIdentity({ workspace }: WorkspaceProps) {
  if (!workspace)
    return (
      <Link to="/" className={cn('rounded-md', navFocusClass)}>
        <AppLogo />
      </Link>
    );

  return (
    <Link
      to="/"
      title={workspace.name}
      className={cn(
        '-ms-2 me-2 flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 transition-colors hover:bg-muted motion-reduce:transition-none',
        navFocusClass
      )}
    >
      <HeaderMark workspace={workspace} />
      <span className="grid min-w-0 leading-tight">
        <bdi className="truncate text-sm font-semibold text-foreground">
          {workspace.name}
        </bdi>
        <span className="flex min-w-0 items-center gap-1 text-[11px] font-medium text-muted-foreground">
          <AppLogo variant="icon" decorative className="size-3" />
          <span className="truncate">{APP_NAME}</span>
        </span>
      </span>
    </Link>
  );
}
