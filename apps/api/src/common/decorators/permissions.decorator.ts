import { SetMetadata } from '@nestjs/common';
import type { Permission } from '@nexus/shared';

export const PERMISSIONS_KEY = 'permissions';

/** Permissions requises (matrice de @nexus/shared), vérifiées par PermissionsGuard global. */
export const Permissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
