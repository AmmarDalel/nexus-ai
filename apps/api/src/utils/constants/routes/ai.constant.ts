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
const WORKSPACE_ASSISTANT_ROUTES = {
  BASE: 'assistant',
  GET: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.ai.GET_ASSISTANT,
    description: SUCCESS_MESSAGES.ai.GET_ASSISTANT,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  UPDATE: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.ai.UPDATE_ASSISTANT,
    description: SUCCESS_MESSAGES.ai.UPDATE_ASSISTANT,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
} as const;

const PLATFORM_AI_PROVIDER_ROUTES = {
  BASE: 'platform/ai-providers',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.ai.GET_PROVIDERS,
    description: SUCCESS_MESSAGES.ai.GET_PROVIDERS,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired],
  },
  UPDATE: {
    path: ':provider',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.ai.UPDATE_PROVIDER,
    description: SUCCESS_MESSAGES.ai.UPDATE_PROVIDER,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired, ERRORS.ai.providerNotFound],
  },
} as const;

export { WORKSPACE_ASSISTANT_ROUTES, PLATFORM_AI_PROVIDER_ROUTES };
