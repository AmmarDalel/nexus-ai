/* -------------------------------------------------------------------------- */
/*                               Workspace roles                              */
/* -------------------------------------------------------------------------- */

// Fixed roles for the MVP (custom roles are planned for V2).
export const WORKSPACE_ROLES = ['OWNER', 'ADMIN', 'SUPERVISOR', 'AGENT'] as const;
export type WorkspaceRole = (typeof WORKSPACE_ROLES)[number];

export const MEMBER_STATUSES = ['ACTIVE', 'SUSPENDED'] as const;
export type MemberStatus = (typeof MEMBER_STATUSES)[number];

/** Higher rank = more authority. */
const RANK: Record<WorkspaceRole, number> = { OWNER: 3, ADMIN: 2, SUPERVISOR: 1, AGENT: 0 };

/**
 * Hierarchy rule: a member only manages members of a strictly lower rank, and the Owner is the only
 * one who manages Admins. The Owner role is never assigned: it stays with the workspace creator.
 */
export function canManageRole(actor: WorkspaceRole, target: WorkspaceRole): boolean {
  if (target === 'OWNER') return false;
  if (actor === 'OWNER') return true;
  return actor === 'ADMIN' && RANK[target] < RANK.ADMIN;
}

/** Roles an actor may give through an invitation or a role change. */
export function assignableRoles(actor: WorkspaceRole): WorkspaceRole[] {
  return WORKSPACE_ROLES.filter((role) => canManageRole(actor, role));
}
