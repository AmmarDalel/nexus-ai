import type { WorkspaceRole } from './roles';

/**
 * Permissions d'un workspace. La matrice ci-dessous est la seule source de vérité :
 * l'API l'applique dans ses guards, les apps s'en servent pour adapter l'interface.
 */
export const PERMISSIONS = [
  'workspace:manage',
  'workspace:transfer',
  'workspace:delete',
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
  'contacts:manage',
  'analytics:read',
  'analytics:read:individual',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

const OWNER_ONLY: readonly Permission[] = [
  'workspace:transfer',
  'workspace:delete',
  'billing:manage',
];

export const ROLE_PERMISSIONS: Record<WorkspaceRole, readonly Permission[]> = {
  OWNER: PERMISSIONS,
  ADMIN: PERMISSIONS.filter((p) => !OWNER_ONLY.includes(p)),
  SUPERVISOR: [
    'conversations:read:team',
    'conversations:read:assigned',
    'conversations:assign',
    'conversations:reply',
    'copilot:use',
    'contacts:manage',
    'analytics:read',
    'analytics:read:individual',
  ],
  AGENT: ['conversations:read:assigned', 'conversations:reply', 'copilot:use', 'contacts:manage'],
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

/** Périmètre des conversations visibles pour un rôle. */
export type ConversationScope = 'all' | 'team' | 'assigned';
export function conversationScope(role: WorkspaceRole): ConversationScope {
  if (can(role, 'conversations:read:all')) return 'all';
  if (can(role, 'conversations:read:team')) return 'team';
  return 'assigned';
}
