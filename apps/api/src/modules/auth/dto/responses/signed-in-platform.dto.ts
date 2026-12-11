/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import { type SignedInPlatform } from '@nexus/shared';
import { PlatformAdminProfileResponseDto } from './platform-admin-profile.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class SignedInPlatformResponseDto implements SignedInPlatform {
  @ApiProperty() accessToken: string;
  @ApiProperty({ type: PlatformAdminProfileResponseDto }) admin: PlatformAdminProfileResponseDto;
}
