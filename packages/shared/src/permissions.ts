/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { WorkspaceRole } from './roles';

/* -------------------------------------------------------------------------- */
/*                                 Permissions                                */
/* -------------------------------------------------------------------------- */

/**
 * Single source of truth for workspace permissions: the API enforces it in its guards,
 * the apps use it to adapt the interface. Never check a role directly, check a permission.
 */
export const PERMISSIONS = [
  'workspace:manage',
  'billing:manage',
  'members:manage',
  'channels:manage',
  'ai:configure',
  'knowledge:manage',
  'automations:manage',
  'conversations:read:all',
  'conversations:read:team',
  'conversations:read:assigned',
  'conversations:assign',
  'conversations:reply',
  'copilot:use',
  'analytics:read',
  'analytics:read:agents',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const OWNER_ONLY: readonly Permission[] = ['billing:manage'];

export const ROLE_PERMISSIONS: Readonly<Record<WorkspaceRole, readonly Permission[]>> = {
  OWNER: PERMISSIONS,
  ADMIN: PERMISSIONS.filter((p) => !OWNER_ONLY.includes(p)),
  // Supervisors see the conversations of their team (scope enforced by the inbox module).
  SUPERVISOR: [
    'conversations:read:team',
    'conversations:read:assigned',
    'conversations:assign',
    'conversations:reply',
    'copilot:use',
    'analytics:read',
    'analytics:read:agents',
  ],
  AGENT: ['conversations:read:assigned', 'conversations:reply', 'copilot:use'],
};

export function can(role: WorkspaceRole | null | undefined, permission: Permission): boolean {
  return !!role && ROLE_PERMISSIONS[role].includes(permission);
}

export function canAll(
  role: WorkspaceRole | null | undefined,
  permissions: readonly Permission[],
): boolean {
  return permissions.every((p) => can(role, p));
}
