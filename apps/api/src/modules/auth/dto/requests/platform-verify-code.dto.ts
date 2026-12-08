/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { IsEmail, Matches } from 'class-validator';
import { VALIDATION_MESSAGES } from 'src/utils/constants/validation-messages.constants';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class PlatformVerifyCodeBodyDto {
  @IsEmail() email: string;
  @Matches(/^\d{6}$/, { message: VALIDATION_MESSAGES.AUTH.CODE_FORMAT }) code: string;
}
