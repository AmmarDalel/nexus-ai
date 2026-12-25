/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ROLE_PERMISSIONS } from '@nexus/shared';
import { type PublicUrlResolver, workspaceLogoUrl } from 'src/utils/helpers/workspace-logo.helper';
import type { Prisma } from 'src/utils/types';
import type { PlatformAdminProfileResponseDto } from './dto/responses/platform-admin-profile.dto';
import type { WorkspaceSessionResponseDto } from './dto/responses/workspace-session.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

/** Everything needed to open a session and describe it to the app. */
export const MEMBER_SESSION_SELECT = {
  id: true,
  role: true,
  status: true,
  user: { select: { id: true, name: true, email: true, locale: true, deletedAt: true } },
  workspace: {
    select: {
      id: true,
      name: true,
      logoKey: true,
      status: true,
      trialEndsAt: true,
      deletedAt: true,
    },
  },
} satisfies Prisma.WorkspaceMemberSelect;

export type MemberWithSession = Prisma.WorkspaceMemberGetPayload<{
  select: typeof MEMBER_SESSION_SELECT;
}>;

export function mapMemberToSessionResponseDto(
  member: MemberWithSession,
  publicUrl: PublicUrlResolver,
): WorkspaceSessionResponseDto {
  const { user, workspace } = member;
  return {
    user: { id: user.id, name: user.name, email: user.email, locale: user.locale },
    workspace: {
      id: workspace.id,
      name: workspace.name,
      logoUrl: workspaceLogoUrl(workspace.logoKey, publicUrl),
      status: workspace.status,
      trialEndsAt: workspace.trialEndsAt?.toISOString() ?? null,
    },
    role: member.role,
    memberStatus: member.status,
    permissions: [...ROLE_PERMISSIONS[member.role]],
  };
}

export function mapPlatformAdminToProfileResponseDto(admin: {
  id: string;
  name: string;
  email: string;
}): PlatformAdminProfileResponseDto {
  return { id: admin.id, name: admin.name, email: admin.email };
}
