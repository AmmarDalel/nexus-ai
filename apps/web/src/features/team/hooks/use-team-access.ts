/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import {
  assignableRoles,
  canManageRole,
  type WorkspaceRole
} from '@nexus/shared';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/**
 * What the signed-in member may do on the team. The interface only hides what the API would
 * refuse anyway: the hierarchy rule is enforced server-side as well.
 */
export function useTeamAccess() {
  const session = useStore((s) => s.session);
  const role = session?.role ?? null;
  const userId = session?.user.id ?? null;

  return useMemo(
    () => ({
      userId,
      /** Roles the member may give through an invitation or a role change. */
      assignable: role ? assignableRoles(role) : [],
      /** Whether a member (other than oneself) with this role can be managed. */
      canManage: (target: WorkspaceRole, targetUserId?: string) =>
        !!role && targetUserId !== userId && canManageRole(role, target),
      isSelf: (targetUserId: string) => targetUserId === userId
    }),
    [role, userId]
  );
}

export type TeamAccess = ReturnType<typeof useTeamAccess>;
