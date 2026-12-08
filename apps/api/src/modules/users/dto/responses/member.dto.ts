/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { MemberStatus, WorkspaceRole } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class MemberItemDto {
  id: string;
  userId: string;
  name: string;
  email: string;
  @ApiProperty({ enum: WorkspaceRole }) role: WorkspaceRole;
  @ApiProperty({ enum: MemberStatus }) status: MemberStatus;
  teamId: string | null;
  lastActiveAt: string | null;
}

export class InvitationItemDto {
  id: string;
  email: string;
  @ApiProperty({ enum: WorkspaceRole }) role: WorkspaceRole;
  expiresAt: string;
  createdAt: string;
}

export class GetMembersResponseDto {
  @ApiProperty({ type: [MemberItemDto] }) members: MemberItemDto[];
  @ApiProperty({ type: [InvitationItemDto] }) invitations: InvitationItemDto[];
}

export class InviteMembersResponseDto {
  sent: string[];
  skipped: string[];
}
