/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constant';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

const AUTHENTICATED = [ERRORS.nest.unauthorized, ERRORS.nest.accessDenied] as const;

export const WORKSPACE_ROUTES = {
  BASE: 'workspace',
  DETAIL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.DETAIL,
    description: 'Identity, general information and subscription status of the workspace',
    errors: AUTHENTICATED,
  },
  UPDATE: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.UPDATE,
    description: 'Update the identity and general information; null clears an optional field',
    errors: [ERRORS.nest.validation, ...AUTHENTICATED],
  },
  UPDATE_LOGO: {
    path: 'logo',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.UPDATE_LOGO,
    description:
      'Replace the logo (multipart field "file": PNG, JPEG or WebP, 2 MB max, 128 px min). ' +
      'The image is re-encoded into a 512 px square WebP without metadata.',
    errors: [
      ...AUTHENTICATED,
      ERRORS.workspace.logoRequired,
      ERRORS.workspace.logoUnsupported,
      ERRORS.workspace.logoTooLarge,
      ERRORS.workspace.logoTooSmall,
      ERRORS.nest.tooManyRequests,
      ERRORS.storage.storageUnavailable,
    ],
  },
  REMOVE_LOGO: {
    path: 'logo',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.REMOVE_LOGO,
    description: 'Remove the logo: the initials of the workspace are shown instead',
    errors: [...AUTHENTICATED, ERRORS.storage.storageUnavailable],
  },
} as const;
