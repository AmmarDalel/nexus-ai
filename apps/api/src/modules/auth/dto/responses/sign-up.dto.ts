/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import type { SignUpResult } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class SignUpResponseDto implements SignUpResult {
  @ApiProperty({
    example: 'ines@academie-lumen.fr',
    description: 'Address the verification link was sent to (normalized)',
  })
  email: string;
}
