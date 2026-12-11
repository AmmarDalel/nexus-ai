import { ApiProperty } from '@nestjs/swagger';
import { PASSWORD_MAX_LENGTH } from '@nexus/shared';
import { IsString, Length } from 'class-validator';
import { MeetsPasswordPolicy } from 'src/utils/validators/password-policy.validator';

export class ChangePasswordRequestDto {
  @ApiProperty({ format: 'password' })
  @IsString()
  @Length(1, PASSWORD_MAX_LENGTH)
  currentPassword: string;

  @ApiProperty({ format: 'password' })
  @MeetsPasswordPolicy()
  newPassword: string;
}
