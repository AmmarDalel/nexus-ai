import { ApiProperty } from '@nestjs/swagger';
import { MeetsPasswordPolicy } from 'src/utils/validators/password-policy.validator';
import { TokenRequestDto } from './token.dto';

export class ResetPasswordRequestDto extends TokenRequestDto {
  @ApiProperty({ format: 'password' })
  @MeetsPasswordPolicy()
  password: string;
}
