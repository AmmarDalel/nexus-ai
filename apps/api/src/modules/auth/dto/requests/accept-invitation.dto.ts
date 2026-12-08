/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsString, MaxLength, MinLength } from 'class-validator';
import { IsStrongPassword } from 'src/utils/validators/is-strong-password.validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class AcceptInvitationBodyDto {
  @IsString() @MinLength(20) token: string;
  @IsString() @MinLength(2) @MaxLength(80) name: string;
  @IsStrongPassword() password: string;
}
