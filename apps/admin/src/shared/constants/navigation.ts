/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LinkProps } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import {
  Building2,
  Coins,
  Cpu,
  LayoutDashboard,
  ScrollText
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

export type NavItem = {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: LucideIcon;
};
export type NavSection = { label: string; items: NavItem[] };

export const NAVIGATION: NavSection[] = [
  {
    label: 'nav.platform',
    items: [
      { to: '/overview', label: 'nav.overview', icon: LayoutDashboard },
      { to: '/workspaces', label: 'nav.workspaces', icon: Building2 }
    ]
  },
  {
    label: 'nav.ai',
    items: [
      { to: '/ai-providers', label: 'nav.aiProviders', icon: Cpu },
      { to: '/ai-usage', label: 'nav.aiUsage', icon: Coins }
    ]
  },
  {
    label: 'nav.security',
    items: [{ to: '/audit', label: 'nav.audit', icon: ScrollText }]
  }
];
