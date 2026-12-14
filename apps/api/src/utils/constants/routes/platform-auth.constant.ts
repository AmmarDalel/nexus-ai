/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constant';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

const M = SUCCESS_MESSAGES.platformAuth;

export const PLATFORM_AUTH_ROUTES = {
  BASE: 'platform/auth',
  SIGN_IN: {
    path: 'sign-in',
    status: HttpStatus.OK,
    responseMessage: M.SIGN_IN,
    description: 'Check the password and email a sign-in code (step 1 of 2)',
    errors: [ERRORS.nest.validation, ERRORS.auth.invalidCredentials, ERRORS.auth.tooManyAttempts],
  },
  VERIFY_CODE: {
    path: 'verify-code',
    status: HttpStatus.OK,
    responseMessage: M.VERIFY_CODE,
    description: 'Verify the emailed code and sign in (step 2 of 2)',
    errors: [ERRORS.nest.validation, ERRORS.auth.invalidOrExpiredCode],
  },
  REFRESH: {
    path: 'refresh',
    status: HttpStatus.OK,
    responseMessage: M.REFRESH,
    description: 'Rotate the refresh cookie and get a new access token',
    errors: [ERRORS.auth.invalidOrigin, ERRORS.auth.sessionExpired],
  },
  SIGN_OUT: {
    path: 'sign-out',
    status: HttpStatus.OK,
    responseMessage: M.SIGN_OUT,
    description: 'Sign out of the current device',
    errors: [ERRORS.auth.invalidOrigin],
  },
  ME: {
    path: 'me',
    status: HttpStatus.OK,
    responseMessage: M.ME,
    description: 'Current Nexus AI team member',
    errors: [ERRORS.nest.unauthorized],
  },
} as const;
