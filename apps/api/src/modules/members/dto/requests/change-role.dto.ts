import { ApiProperty } from '@nestjs/swagger';
import { WORKSPACE_ROLES, type WorkspaceRole } from '@nexus/shared';
import { IsIn } from 'class-validator';

export class ChangeRoleRequestDto {
  @ApiProperty({ enum: WORKSPACE_ROLES, description: 'OWNER is never assignable: it stays with the workspace creator' })
  @IsIn(WORKSPACE_ROLES)
  role: WorkspaceRole;
}
