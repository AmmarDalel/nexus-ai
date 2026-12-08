/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Invitation, Membership, User } from 'src/utils/types';
import type { InvitationItemDto, MemberItemDto } from './dto/responses/member.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

export const mapMembershipToMemberItemDto = (m: Membership & { user: User }): MemberItemDto => ({
  id: m.id,
  userId: m.userId,
  name: m.user.name,
  email: m.user.email,
  role: m.role,
  status: m.status,
  teamId: m.teamId,
  lastActiveAt: m.lastActiveAt?.toISOString() ?? null,
});

export const mapInvitationToItemDto = (i: Invitation): InvitationItemDto => ({
  id: i.id,
  email: i.email,
  role: i.role,
  expiresAt: i.expiresAt.toISOString(),
  createdAt: i.createdAt.toISOString(),
});
