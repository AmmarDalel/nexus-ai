/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import { type SessionWorkspace, WORKSPACE_STATUSES, type WorkspaceStatus } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class SessionWorkspaceResponseDto implements SessionWorkspace {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty() name: string;
  @ApiProperty({ type: String, nullable: true }) logoUrl: string | null;
  @ApiProperty({ enum: WORKSPACE_STATUSES }) status: WorkspaceStatus;
  @ApiProperty({ type: String, format: 'date-time', nullable: true }) trialEndsAt: string | null;
}
