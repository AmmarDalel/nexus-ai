/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import type { MembersSummary, WorkspaceRole } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

class MembersByRoleResponseDto implements Record<WorkspaceRole, number> {
  @ApiProperty({ example: 1 }) OWNER: number;
  @ApiProperty({ example: 1 }) ADMIN: number;
  @ApiProperty({ example: 1 }) SUPERVISOR: number;
  @ApiProperty({ example: 4 }) AGENT: number;
}

export class MembersSummaryResponseDto implements MembersSummary {
  @ApiProperty({ example: 6 }) active: number;
  @ApiProperty({ example: 1 }) suspended: number;
  @ApiProperty({ example: 1, description: 'Pending invitations, expired ones included' })
  invited: number;
  @ApiProperty({
    type: MembersByRoleResponseDto,
    description: 'Members per role, suspended ones included',
  })
  byRole: MembersByRoleResponseDto;
}
