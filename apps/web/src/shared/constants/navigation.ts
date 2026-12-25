/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LinkProps } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import {
  BriefcaseBusiness,
  CreditCard,
  House,
  ShieldCheck,
  Users
} from 'lucide-react';
import type { Permission } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

export type NavLink = {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: LucideIcon;
  /** Shown only to members holding this permission. */
  permission?: Permission;
};

export type NavItem = NavLink & {
  /** Sections of the page (its tabs): offered by the global search, not by the sidebar. */
  sections?: NavLink[];
};

export type NavSection = { label: string; items: NavItem[] };

// Each module adds its entry here.
export const NAVIGATION: NavSection[] = [
  {
    label: 'nav.main',
    items: [{ to: '/', label: 'nav.home', icon: House }]
  },
  {
    label: 'nav.workspace',
    items: [
      {
        to: '/team',
        label: 'nav.team',
        icon: Users,
        permission: 'members:manage',
        sections: [
          {
            to: '/team/workspace',
            label: 'team.sections.workspace',
            icon: BriefcaseBusiness,
            permission: 'workspace:manage'
          },
          {
            to: '/team/roles',
            label: 'team.sections.roles',
            icon: ShieldCheck
          },
          {
            to: '/team/plan',
            label: 'team.sections.plan',
            icon: CreditCard,
            permission: 'workspace:manage'
          }
        ]
      }
    ]
  }
];
