/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constant';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

// Source of truth: path, HTTP status, success message and documented errors (Swagger).
const M = SUCCESS_MESSAGES.auth;
const COOKIE_ERRORS = [ERRORS.auth.invalidOrigin, ERRORS.auth.sessionExpired] as const;

export const AUTH_ROUTES = {
  BASE: 'auth',
  SIGN_UP: {
    path: 'sign-up',
    status: HttpStatus.ACCEPTED,
    responseMessage: M.SIGN_UP,
    description: 'Create a workspace and its Owner, then email a verification link',
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  VERIFY_EMAIL: {
    path: 'verify-email',
    status: HttpStatus.OK,
    responseMessage: M.VERIFY_EMAIL,
    description: 'Confirm the sign-up with the emailed link: creates the account and signs in',
    errors: [ERRORS.nest.validation, ERRORS.auth.invalidOrExpiredLink],
  },
  RESEND_VERIFICATION: {
    path: 'verify-email/resend',
    status: HttpStatus.ACCEPTED,
    responseMessage: M.RESEND_VERIFICATION,
    description: 'Send a new verification link',
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  SIGN_IN: {
    path: 'sign-in',
    status: HttpStatus.OK,
    responseMessage: M.SIGN_IN,
    description: 'Sign in with email and password',
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.invalidCredentials,
      ERRORS.auth.emailNotVerified,
      ERRORS.auth.accountSuspended,
      ERRORS.auth.workspaceSuspended,
      ERRORS.auth.tooManyAttempts,
    ],
  },
  REFRESH: {
    path: 'refresh',
    status: HttpStatus.OK,
    responseMessage: M.REFRESH,
    description: 'Rotate the refresh cookie and get a new access token',
    errors: [...COOKIE_ERRORS, ERRORS.auth.accountSuspended, ERRORS.auth.workspaceSuspended],
  },
  SIGN_OUT: {
    path: 'sign-out',
    status: HttpStatus.OK,
    responseMessage: M.SIGN_OUT,
    description: 'Sign out of the current device',
    errors: [ERRORS.auth.invalidOrigin],
  },
  SIGN_OUT_ALL: {
    path: 'sign-out-all',
    status: HttpStatus.OK,
    responseMessage: M.SIGN_OUT_ALL,
    description: 'Sign out of every device',
    errors: [ERRORS.nest.unauthorized],
  },
  ME: {
    path: 'me',
    status: HttpStatus.OK,
    responseMessage: M.ME,
    description: 'Current user, workspace, role and permissions',
    errors: [
      ERRORS.nest.unauthorized,
      ERRORS.auth.accountSuspended,
      ERRORS.auth.workspaceSuspended,
    ],
  },
  FORGOT_PASSWORD: {
    path: 'forgot-password',
    status: HttpStatus.ACCEPTED,
    responseMessage: M.FORGOT_PASSWORD,
    description: 'Email a password reset link',
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  RESET_PASSWORD: {
    path: 'reset-password',
    status: HttpStatus.OK,
    responseMessage: M.RESET_PASSWORD,
    description: 'Choose a new password with the emailed link (signs out every device)',
    errors: [ERRORS.nest.validation, ERRORS.auth.invalidOrExpiredLink],
  },
  CHANGE_PASSWORD: {
    path: 'me/password',
    status: HttpStatus.OK,
    responseMessage: M.CHANGE_PASSWORD,
    description: 'Change the password (signs out the other devices)',
    errors: [
      ERRORS.nest.validation,
      ERRORS.nest.unauthorized,
      ERRORS.auth.wrongCurrentPassword,
      ERRORS.auth.samePassword,
      ERRORS.auth.tooManyAttempts,
    ],
  },
} as const;
