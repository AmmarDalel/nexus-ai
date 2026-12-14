/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  PASSWORD_MAX_LENGTH,
  SECTORS,
  type Sector,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  TEAM_SIZES,
  type TeamSize,
} from '@nexus/shared';
import { IsEmail, IsIn, IsOptional, IsString, Length, MaxLength } from 'class-validator';
import { IsDisplayName } from 'src/utils/validators/display-name.validator';
import { NormalizeEmail } from 'src/utils/validators/normalize-email.transform';
import { MeetsPasswordPolicy } from 'src/utils/validators/password-policy.validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */

/** Both steps of the sign-up form (account, then company), submitted at once. */
export class SignUpRequestDto {
  @ApiProperty({ example: 'Inès Moreau' })
  @IsString()
  @Length(2, 100)
  @IsDisplayName()
  name: string;

  @ApiProperty({ example: 'ines@academie-lumen.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ format: 'password', maxLength: PASSWORD_MAX_LENGTH })
  @MeetsPasswordPolicy()
  password: string;

  @ApiProperty({ example: 'Académie Lumen' })
  @IsString()
  @Length(2, 80)
  @IsDisplayName()
  workspaceName: string;

  @ApiProperty({ enum: TEAM_SIZES })
  @IsIn(TEAM_SIZES)
  teamSize: TeamSize;

  @ApiProperty({ enum: SECTORS })
  @IsIn(SECTORS)
  sector: Sector;

  @ApiPropertyOptional({ enum: SUPPORTED_LOCALES, default: 'fr' })
  @IsOptional()
  @IsIn(SUPPORTED_LOCALES)
  locale?: SupportedLocale;
}
