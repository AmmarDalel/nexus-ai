/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { SetMetadata } from '@nestjs/common';
import type { Permission } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                 Decorator                                  */
/* -------------------------------------------------------------------------- */

export const PERMISSIONS_KEY = 'requiredPermissions';

/** Every listed permission is required (checked by the global PermissionsGuard). */
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
