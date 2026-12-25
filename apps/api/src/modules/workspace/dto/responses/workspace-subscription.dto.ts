/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import {
  WORKSPACE_STATUSES,
  type WorkspaceStatus,
  type WorkspaceSubscription,
} from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class WorkspaceSubscriptionResponseDto implements WorkspaceSubscription {
  @ApiProperty({ enum: WORKSPACE_STATUSES }) status: WorkspaceStatus;
  @ApiProperty({ type: String, format: 'date-time', nullable: true }) trialEndsAt: string | null;
}
