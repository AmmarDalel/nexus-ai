import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SUPPORTED_LOCALES, type SupportedLocale } from '@nexus/shared';
import { IsIn, IsOptional, IsString, Length } from 'class-validator';
import { TokenRequestDto } from 'src/modules/auth/dto/requests/token.dto';
import { IsDisplayName } from 'src/utils/validators/display-name.validator';
import { MeetsPasswordPolicy } from 'src/utils/validators/password-policy.validator';

export class AcceptInvitationRequestDto extends TokenRequestDto {
  @ApiProperty({ example: 'Yanis Haddad' })
  @IsString()
  @Length(2, 100)
  @IsDisplayName()
  name: string;

  @ApiProperty({ format: 'password' })
  @MeetsPasswordPolicy()
  password: string;

  @ApiPropertyOptional({ enum: SUPPORTED_LOCALES, default: 'fr' })
  @IsOptional()
  @IsIn(SUPPORTED_LOCALES)
  locale?: SupportedLocale;
}
