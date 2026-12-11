/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import { type InvitationPreview, WORKSPACE_ROLES, type WorkspaceRole } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class InvitationPreviewResponseDto implements InvitationPreview {
  @ApiProperty() email: string;
  @ApiProperty({ enum: WORKSPACE_ROLES }) role: WorkspaceRole;
  @ApiProperty() workspaceName: string;
  @ApiProperty({ type: String, nullable: true }) inviterName: string | null;
}
