/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import { type PlatformSignInChallenge } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class PlatformSignInChallengeResponseDto implements PlatformSignInChallenge {
  @ApiProperty({ format: 'uuid' }) challengeId: string;
  @ApiProperty({ description: 'Lifetime of the emailed code, in seconds' }) expiresIn: number;
}
