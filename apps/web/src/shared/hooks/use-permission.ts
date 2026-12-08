import type { Permission } from '@nexus/shared';
import { hasAny } from '@shared/helpers/permission.helper';
import { useSession } from './use-session';

/** true si l'utilisateur possède au moins une des permissions. */
export function usePermission(...permissions: Permission[]) {
  return hasAny(useSession(), permissions);
}
