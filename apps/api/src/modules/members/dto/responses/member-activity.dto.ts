/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import {
  MEMBER_ACTIVITY_TYPES,
  WORKSPACE_ROLES,
  type MemberActivityItem,
  type MemberActivityType,
  type WorkspaceRole,
} from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class MemberActivityResponseDto implements MemberActivityItem {
  @ApiProperty({ example: '6f1c2b8e-3f4a-4b9c-9d2e-1a2b3c4d5e6f' })
  id: string;

  @ApiProperty({ enum: MEMBER_ACTIVITY_TYPES, example: 'ROLE_CHANGED' })
  type: MemberActivityType;

  @ApiProperty({ example: '2026-12-10T09:42:00.000Z' })
  at: string;

  @ApiProperty({
    type: String,
    nullable: true,
    example: 'Inès Moreau',
    description: 'Who acted on the member; null when the member acted themselves',
  })
  actorName: string | null;

  @ApiProperty({ enum: WORKSPACE_ROLES, nullable: true, example: 'AGENT' })
  fromRole: WorkspaceRole | null;

  @ApiProperty({ enum: WORKSPACE_ROLES, nullable: true, example: 'SUPERVISOR' })
  toRole: WorkspaceRole | null;
}
