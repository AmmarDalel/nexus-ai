/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ROLE_PERMISSIONS } from '@nexus/shared';
import type { Membership, Tenant, User } from 'src/utils/types';
import type { WorkspaceSessionDto } from './dto/responses/session.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export function mapMembershipToSessionDto(
  m: Membership & { tenant: Tenant; user: User },
): WorkspaceSessionDto {
  return {
    user: { id: m.user.id, email: m.user.email, name: m.user.name, avatarUrl: m.user.avatarUrl },
    tenant: {
      id: m.tenant.id,
      name: m.tenant.name,
      slug: m.tenant.slug,
      plan: m.tenant.plan,
      status: m.tenant.status,
    },
    role: m.role,
    permissions: [...ROLE_PERMISSIONS[m.role]],
  };
}
