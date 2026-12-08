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
const WORKSPACE_KNOWLEDGE_ROUTES = {
  BASE: 'knowledge',
  FIND_ALL: {
    path: 'documents',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.knowledge.GET_ALL,
    description: SUCCESS_MESSAGES.knowledge.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  CREATE: {
    path: 'documents',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.knowledge.CREATE,
    description: SUCCESS_MESSAGES.knowledge.CREATE,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  REMOVE: {
    path: 'documents/:id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.knowledge.REMOVE,
    description: SUCCESS_MESSAGES.knowledge.REMOVE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.knowledge.documentNotFound,
    ],
  },
  SEARCH: {
    path: 'search',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.knowledge.SEARCH,
    description: SUCCESS_MESSAGES.knowledge.SEARCH,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.ai.providerNotConfigured,
    ],
  },
} as const;

export { WORKSPACE_KNOWLEDGE_ROUTES };
