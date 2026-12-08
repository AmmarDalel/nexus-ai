/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constants';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

// Source de vérité : chemin, code HTTP, message de succès et erreurs documentées (Swagger).
const AUTH_ROUTES = {
  BASE: 'auth',
  SIGN_UP: {
    path: 'sign-up',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.auth.SIGN_UP,
    description: SUCCESS_MESSAGES.auth.SIGN_UP,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.emailIsAlreadyUsed],
  },
  VERIFY_EMAIL: {
    path: 'verify-email',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.VERIFY_EMAIL,
    description: SUCCESS_MESSAGES.auth.VERIFY_EMAIL,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.invalidCode],
  },
  RESEND_VERIFICATION: {
    path: 'resend-verification',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.RESEND_VERIFICATION,
    description: SUCCESS_MESSAGES.auth.RESEND_VERIFICATION,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  SIGN_IN: {
    path: 'sign-in',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.SIGN_IN,
    description: SUCCESS_MESSAGES.auth.SIGN_IN,
    errors: [
      ERRORS.nest.validation,
      ERRORS.nest.tooManyRequests,
      ERRORS.auth.wrongCredentials,
      ERRORS.auth.emailIsNotVerified,
      ERRORS.auth.noActiveWorkspace,
      ERRORS.auth.workspaceSuspended,
      ERRORS.auth.accountSuspended,
    ],
  },
  CONFIRM_SIGN_IN: {
    path: 'confirm-sign-in',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.CONFIRM_SIGN_IN,
    description: SUCCESS_MESSAGES.auth.CONFIRM_SIGN_IN,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.invalidOrExpiredLink],
  },
  REFRESH_TOKENS: {
    path: 'refresh-tokens',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.REFRESH_TOKENS,
    description: SUCCESS_MESSAGES.auth.REFRESH_TOKENS,
    errors: [
      ERRORS.nest.validation,
      ERRORS.nest.tooManyRequests,
      ERRORS.auth.missingRefreshToken,
      ERRORS.auth.invalidRefreshToken,
    ],
  },
  SIGN_OUT: {
    path: 'sign-out',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.SIGN_OUT,
    description: SUCCESS_MESSAGES.auth.SIGN_OUT,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  FORGOT_PASSWORD: {
    path: 'forgot-password',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.FORGOT_PASSWORD,
    description: SUCCESS_MESSAGES.auth.FORGOT_PASSWORD,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests],
  },
  RESET_PASSWORD: {
    path: 'reset-password',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.RESET_PASSWORD,
    description: SUCCESS_MESSAGES.auth.RESET_PASSWORD,
    errors: [
      ERRORS.nest.validation,
      ERRORS.nest.tooManyRequests,
      ERRORS.auth.invalidOrExpiredLink,
      ERRORS.auth.samePassword,
    ],
  },
  ME: {
    path: 'me',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.ME,
    description: SUCCESS_MESSAGES.auth.ME,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.authRequired],
  },
  GET_INVITATION: {
    path: 'invitations/:token',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.GET_INVITATION,
    description: SUCCESS_MESSAGES.auth.GET_INVITATION,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.invitationInvalid],
  },
  ACCEPT_INVITATION: {
    path: 'invitations/accept',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.ACCEPT_INVITATION,
    description: SUCCESS_MESSAGES.auth.ACCEPT_INVITATION,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.invitationInvalid],
  },
} as const;

const PLATFORM_AUTH_ROUTES = {
  BASE: 'platform/auth',
  SIGN_IN: {
    path: 'sign-in',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.PLATFORM_SIGN_IN,
    description: SUCCESS_MESSAGES.auth.PLATFORM_SIGN_IN,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.wrongCredentials],
  },
  VERIFY_CODE: {
    path: 'verify-code',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.PLATFORM_VERIFY_CODE,
    description: SUCCESS_MESSAGES.auth.PLATFORM_VERIFY_CODE,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.invalidCode],
  },
  ME: {
    path: 'me',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.auth.ME,
    description: SUCCESS_MESSAGES.auth.ME,
    errors: [ERRORS.nest.validation, ERRORS.nest.tooManyRequests, ERRORS.auth.platformAuthRequired],
  },
} as const;

export { AUTH_ROUTES, PLATFORM_AUTH_ROUTES };
