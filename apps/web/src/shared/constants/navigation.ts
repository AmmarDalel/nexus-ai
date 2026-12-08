/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LinkProps } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import {
  BarChart3,
  Bot,
  Building2,
  Contact,
  Inbox,
  LayoutDashboard,
  Library,
  Plug,
  Users,
  Workflow
} from 'lucide-react';
import type { Permission } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

export type NavItem = {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: LucideIcon;
  /** Affiché si le rôle possède au moins une de ces permissions */
  anyOf?: Permission[];
};

export type NavSection = { label: string; items: NavItem[] };

export const NAVIGATION: NavSection[] = [
  {
    label: 'nav.overview',
    items: [
      { to: '/dashboard', label: 'nav.dashboard', icon: LayoutDashboard },
      { to: '/inbox', label: 'nav.inbox', icon: Inbox },
      {
        to: '/contacts',
        label: 'nav.contacts',
        icon: Contact,
        anyOf: [
          'contacts:manage',
          'conversations:read:all',
          'conversations:read:team'
        ]
      },
      {
        to: '/analytics',
        label: 'nav.analytics',
        icon: BarChart3,
        anyOf: ['analytics:read']
      }
    ]
  },
  {
    label: 'nav.ai',
    items: [
      {
        to: '/assistant',
        label: 'nav.assistant',
        icon: Bot,
        anyOf: ['ai:configure']
      },
      {
        to: '/knowledge',
        label: 'nav.knowledge',
        icon: Library,
        anyOf: ['knowledge:manage']
      },
      {
        to: '/automations',
        label: 'nav.automations',
        icon: Workflow,
        anyOf: ['automations:manage']
      }
    ]
  },
  {
    label: 'nav.settings',
    items: [
      {
        to: '/settings/workspace',
        label: 'nav.workspace',
        icon: Building2,
        anyOf: ['workspace:manage']
      },
      {
        to: '/settings/members',
        label: 'nav.members',
        icon: Users,
        anyOf: ['members:manage']
      },
      {
        to: '/settings/channels',
        label: 'nav.channels',
        icon: Plug,
        anyOf: ['channels:manage']
      }
    ]
  }
];

/** Navigation visible pour un ensemble de permissions. */
export const navigationFor = (permissions: readonly Permission[]) =>
  NAVIGATION.map((section) => ({
    ...section,
    items: section.items.filter(
      (item) => !item.anyOf || item.anyOf.some((p) => permissions.includes(p))
    )
  })).filter((section) => section.items.length > 0);
