/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsEmail, Matches } from 'class-validator';
import { VALIDATION_MESSAGES } from 'src/utils/constants/validation-messages.constants';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class VerifyEmailBodyDto {
  @IsEmail() email: string;
  /** Code à 6 chiffres reçu par email */
  @Matches(/^\d{6}$/, { message: VALIDATION_MESSAGES.AUTH.CODE_FORMAT }) code: string;
}
