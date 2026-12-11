/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Prisma } from 'src/utils/types';
import type { PendingInvitationResponseDto } from './dto/responses/pending-invitation.dto';
import type { WorkspaceMemberResponseDto } from './dto/responses/workspace-member.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const MEMBER_ITEM_SELECT = {
  id: true,
  userId: true,
  role: true,
  status: true,
  joinedAt: true,
  user: { select: { name: true, email: true, lastLoginAt: true } },
} satisfies Prisma.WorkspaceMemberSelect;

export function mapMemberToResponseDto(
  m: Prisma.WorkspaceMemberGetPayload<{ select: typeof MEMBER_ITEM_SELECT }>,
): WorkspaceMemberResponseDto {
  return {
    id: m.id,
    userId: m.userId,
    name: m.user.name,
    email: m.user.email,
    role: m.role,
    status: m.status,
    joinedAt: m.joinedAt.toISOString(),
    lastLoginAt: m.user.lastLoginAt?.toISOString() ?? null,
  };
}

/** Neither accepted nor revoked; an expired invitation stays pending until it is sent again. */
export const PENDING_INVITATION = {
  acceptedAt: null,
  revokedAt: null,
} as const satisfies Prisma.InvitationWhereInput;

export const INVITATION_ITEM_SELECT = {
  id: true,
  email: true,
  role: true,
  createdAt: true,
  expiresAt: true,
  invitedBy: { select: { name: true } },
} satisfies Prisma.InvitationSelect;

export function mapInvitationToResponseDto(
  i: Prisma.InvitationGetPayload<{ select: typeof INVITATION_ITEM_SELECT }>,
  now = new Date(),
): PendingInvitationResponseDto {
  return {
    id: i.id,
    email: i.email,
    role: i.role,
    invitedByName: i.invitedBy?.name ?? null,
    createdAt: i.createdAt.toISOString(),
    expiresAt: i.expiresAt.toISOString(),
    isExpired: i.expiresAt <= now,
  };
}
