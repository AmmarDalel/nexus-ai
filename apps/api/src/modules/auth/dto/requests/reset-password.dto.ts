/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';
import { IsStrongPassword } from 'src/utils/validators/is-strong-password.validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class ResetPasswordBodyDto {
  @IsString() @MinLength(20) token: string;
  @IsStrongPassword() password: string;
  /** Déconnecter les autres appareils (true par défaut) */
  @IsOptional() @IsBoolean() signOutOtherDevices?: boolean;
}
