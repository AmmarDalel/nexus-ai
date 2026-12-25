/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty } from '@nestjs/swagger';
import {
  SECTORS,
  type Sector,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  TEAM_SIZES,
  type TeamSize,
  type WorkspaceSettings,
} from '@nexus/shared';
import { WorkspaceSubscriptionResponseDto } from './workspace-subscription.dto';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

export class WorkspaceSettingsResponseDto implements WorkspaceSettings {
  @ApiProperty({ format: 'uuid' }) id: string;
  @ApiProperty({ example: 'Académie Lumen' }) name: string;
  @ApiProperty({
    type: String,
    nullable: true,
    format: 'uri',
    description: 'Absolute URL of the logo on the image CDN; changes with every upload',
  })
  logoUrl: string | null;
  @ApiProperty({ enum: SECTORS }) sector: Sector;
  @ApiProperty({ enum: TEAM_SIZES }) teamSize: TeamSize;
  @ApiProperty({ example: 'Europe/Paris' }) timezone: string;
  @ApiProperty({ enum: SUPPORTED_LOCALES }) defaultLocale: SupportedLocale;
  @ApiProperty({ type: String, nullable: true, example: 'https://academie-lumen.fr' })
  website: string | null;
  @ApiProperty({ type: String, nullable: true, example: 'support@academie-lumen.fr' })
  supportEmail: string | null;
  @ApiProperty({ type: WorkspaceSubscriptionResponseDto })
  subscription: WorkspaceSubscriptionResponseDto;
  @ApiProperty({ format: 'date-time' }) createdAt: string;
}
