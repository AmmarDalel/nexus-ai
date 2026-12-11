/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { can } from '@nexus/shared';
import { NAVIGATION, type NavSection } from '@shared/constants/navigation';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/**
 * Navigation of the signed-in member: entries they may not open are hidden, and a section left
 * empty disappears. Shared by the sidebar and the mobile bar so both always list the same pages.
 */
export function useVisibleNavigation(): NavSection[] {
  const role = useStore((s) => s.session?.role);

  return useMemo(
    () =>
      NAVIGATION.map((section) => ({
        ...section,
        items: section.items.filter(
          (item) => !item.permission || can(role, item.permission)
        )
      })).filter((section) => section.items.length > 0),
    [role]
  );
}
