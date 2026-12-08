/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Membership, Tenant, User } from 'src/utils/types';
import type { PlatformWorkspaceItemDto, WorkspaceDto } from './dto/responses/workspace.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export function mapTenantToWorkspaceDto(t: Tenant): WorkspaceDto {
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    sector: t.sector,
    timezone: t.timezone,
    locale: t.locale,
    logoUrl: t.logoUrl,
    website: t.website,
    supportEmail: t.supportEmail,
    plan: t.plan,
    status: t.status,
    trialEndsAt: t.trialEndsAt?.toISOString() ?? null,
    createdAt: t.createdAt.toISOString(),
  };
}

type TenantWithOwner = Tenant & {
  memberships: Array<Membership & { user: User }>;
  _count: { memberships: number };
};

export function mapTenantToPlatformItemDto(t: TenantWithOwner): PlatformWorkspaceItemDto {
  const owner = t.memberships[0]?.user;
  return {
    id: t.id,
    name: t.name,
    slug: t.slug,
    plan: t.plan,
    status: t.status,
    owner: owner ? { name: owner.name, email: owner.email } : null,
    members: t._count.memberships,
    createdAt: t.createdAt.toISOString(),
  };
}
