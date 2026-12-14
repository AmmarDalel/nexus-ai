/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import type { PasswordResetResult } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class PasswordResetResponseDto implements PasswordResetResult {
  @ApiProperty({
    example: 'i•••s@academie-lumen.fr',
    description: 'Masked address the confirmation email was sent to',
  })
  emailHint: string;
}
