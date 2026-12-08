/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Matches } from 'class-validator';
import { PASSWORD_REGEX } from 'src/utils/constants/app-security.constant';
import { VALIDATION_MESSAGES } from 'src/utils/constants/validation-messages.constants';

/* -------------------------------------------------------------------------- */
/*                                 Validator                                  */
/* -------------------------------------------------------------------------- */

export const IsStrongPassword = () =>
  Matches(PASSWORD_REGEX, { message: VALIDATION_MESSAGES.AUTH.WEAK_PASSWORD });
