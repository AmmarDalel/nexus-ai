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
  @ApiProperty({
    type: String,
    nullable: true,
    format: 'uri',
    description: 'Absolute URL of the logo on the image CDN',
    example:
      'https://res.cloudinary.com/nexus-ai/image/upload/nexus/prod/5b1c8f0e-2d4a-4f6b-9c1e-7a3d2b9f0c11/logo/0f8fad5b-d9cb-469f-a165-70867728950e.webp',
  })
  logoUrl: string | null;
  @ApiProperty({ enum: WORKSPACE_STATUSES }) status: WorkspaceStatus;
  @ApiProperty({ type: String, format: 'date-time', nullable: true }) trialEndsAt: string | null;
}
