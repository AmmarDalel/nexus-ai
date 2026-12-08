/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { redirect } from '@tanstack/react-router';
import type { Permission, WorkspaceSession } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export const hasAny = (
  session: WorkspaceSession | null | undefined,
  permissions: readonly Permission[]
) => !!session && permissions.some((p) => session.permissions.includes(p));

/** Garde de route : sans la permission, retour au tableau de bord. */
export function requirePermission(
  session: WorkspaceSession,
  permissions: readonly Permission[]
) {
  if (!hasAny(session, permissions)) throw redirect({ to: '/dashboard' });
}
