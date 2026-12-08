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
const WORKSPACE_NOTIFICATION_ROUTES = {
  BASE: 'notifications',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.notification.GET_ALL,
    description: SUCCESS_MESSAGES.notification.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  MARK_READ: {
    path: ':id/read',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.notification.MARK_READ,
    description: SUCCESS_MESSAGES.notification.MARK_READ,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.notification.notificationNotFound,
    ],
  },
  MARK_ALL_READ: {
    path: 'read-all',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.notification.MARK_ALL_READ,
    description: SUCCESS_MESSAGES.notification.MARK_ALL_READ,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
} as const;

export { WORKSPACE_NOTIFICATION_ROUTES };
