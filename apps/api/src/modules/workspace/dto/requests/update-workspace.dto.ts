/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  SECTORS,
  type Sector,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  TEAM_SIZES,
  type TeamSize,
  type UpdateWorkspaceInput,
  WORKSPACE_NAME_LENGTH,
  WORKSPACE_WEBSITE_MAX_LENGTH,
} from '@nexus/shared';
import { IsEmail, IsIn, IsOptional, IsString, IsUrl, Length, MaxLength } from 'class-validator';
import { IsDisplayName } from 'src/utils/validators/display-name.validator';
import { NormalizeEmail } from 'src/utils/validators/normalize-email.transform';
import { EmptyToNull, OmittableField } from 'src/utils/validators/optional-field.validator';
import { IsTimeZone } from 'src/utils/validators/time-zone.validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

/** Partial update: a field left out keeps its value; null or "" clears an optional one. */
export class UpdateWorkspaceRequestDto implements UpdateWorkspaceInput {
  @ApiPropertyOptional({ example: 'Académie Lumen' })
  @OmittableField()
  @IsString()
  @Length(WORKSPACE_NAME_LENGTH.min, WORKSPACE_NAME_LENGTH.max)
  @IsDisplayName()
  name?: string;

  @ApiPropertyOptional({ enum: SECTORS })
  @OmittableField()
  @IsIn(SECTORS)
  sector?: Sector;

  @ApiPropertyOptional({ enum: TEAM_SIZES })
  @OmittableField()
  @IsIn(TEAM_SIZES)
  teamSize?: TeamSize;

  @ApiPropertyOptional({ example: 'Europe/Paris', description: 'Canonical IANA time zone' })
  @OmittableField()
  @IsTimeZone()
  timezone?: string;

  @ApiPropertyOptional({ enum: SUPPORTED_LOCALES })
  @OmittableField()
  @IsIn(SUPPORTED_LOCALES)
  defaultLocale?: SupportedLocale;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'https://academie-lumen.fr' })
  @EmptyToNull()
  @IsOptional()
  // Shown as a link to the team and to customers: only web addresses, never javascript: or data:.
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: true })
  @MaxLength(WORKSPACE_WEBSITE_MAX_LENGTH)
  website?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true, example: 'support@academie-lumen.fr' })
  @EmptyToNull()
  @NormalizeEmail()
  @IsOptional()
  @IsEmail()
  @MaxLength(254)
  supportEmail?: string | null;
}
