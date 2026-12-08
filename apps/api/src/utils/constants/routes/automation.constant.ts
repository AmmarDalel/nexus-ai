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
const WORKSPACE_AUTOMATION_ROUTES = {
  BASE: 'automations',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.automation.GET_ALL,
    description: SUCCESS_MESSAGES.automation.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  CREATE: {
    path: '',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.automation.CREATE,
    description: SUCCESS_MESSAGES.automation.CREATE,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  UPDATE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.automation.UPDATE,
    description: SUCCESS_MESSAGES.automation.UPDATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.automation.workflowNotFound,
    ],
  },
  REMOVE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.automation.REMOVE,
    description: SUCCESS_MESSAGES.automation.REMOVE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.automation.workflowNotFound,
    ],
  },
  EXECUTIONS: {
    path: ':id/executions',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.automation.EXECUTIONS,
    description: SUCCESS_MESSAGES.automation.EXECUTIONS,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.automation.workflowNotFound,
    ],
  },
} as const;

export { WORKSPACE_AUTOMATION_ROUTES };
