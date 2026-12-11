import { ApiProperty } from '@nestjs/swagger';
import { PASSWORD_MAX_LENGTH } from '@nexus/shared';
import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { NormalizeEmail } from 'src/utils/validators/normalize-email.transform';

/** The policy is not checked here: older passwords must still sign in. */
export class SignInRequestDto {
  @ApiProperty({ example: 'ines@academie-lumen.fr' })
  @NormalizeEmail()
  @IsEmail()
  @MaxLength(254)
  email: string;

  @ApiProperty({ format: 'password' })
  @IsString()
  @Length(1, PASSWORD_MAX_LENGTH)
  password: string;
}
