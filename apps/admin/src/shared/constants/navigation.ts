/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LinkProps } from '@tanstack/react-router';
import type { LucideIcon } from 'lucide-react';
import { House } from 'lucide-react';

/* -------------------------------------------------------------------------- */
/*                                 Navigation                                 */
/* -------------------------------------------------------------------------- */

export type NavItem = {
  to: NonNullable<LinkProps['to']>;
  label: string;
  icon: LucideIcon;
};
export type NavSection = { label: string; items: NavItem[] };

// Each console module adds its entry here.
export const NAVIGATION: NavSection[] = [
  {
    label: 'nav.main',
    items: [{ to: '/', label: 'nav.home', icon: House }]
  }
];
