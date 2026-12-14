/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import {
  MEMBER_STATUSES,
  type MemberStatus,
  type Permission,
  PERMISSIONS,
  WORKSPACE_ROLES,
  type WorkspaceRole,
  type WorkspaceSession,
} from '@nexus/shared';
import { SessionUserResponseDto } from './session-user.dto';
import { SessionWorkspaceResponseDto } from './session-workspace.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class WorkspaceSessionResponseDto implements WorkspaceSession {
  @ApiProperty({ type: SessionUserResponseDto }) user: SessionUserResponseDto;
  @ApiProperty({ type: SessionWorkspaceResponseDto }) workspace: SessionWorkspaceResponseDto;
  @ApiProperty({ enum: WORKSPACE_ROLES }) role: WorkspaceRole;
  @ApiProperty({ enum: MEMBER_STATUSES }) memberStatus: MemberStatus;
  @ApiProperty({ enum: PERMISSIONS, isArray: true }) permissions: Permission[];
}
