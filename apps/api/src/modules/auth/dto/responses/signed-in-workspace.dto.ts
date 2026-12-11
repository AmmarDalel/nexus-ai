/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import { type SignedInWorkspace } from '@nexus/shared';
import { WorkspaceSessionResponseDto } from './workspace-session.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class SignedInWorkspaceResponseDto implements SignedInWorkspace {
  @ApiProperty() accessToken: string;
  @ApiProperty({ type: WorkspaceSessionResponseDto }) session: WorkspaceSessionResponseDto;
}
