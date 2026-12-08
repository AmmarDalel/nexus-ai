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
const WORKSPACE_ANALYTICS_ROUTES = {
  BASE: 'analytics',
  OVERVIEW: {
    path: 'overview',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.analytics.OVERVIEW,
    description: SUCCESS_MESSAGES.analytics.OVERVIEW,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
} as const;

const PLATFORM_ANALYTICS_ROUTES = {
  BASE: 'platform/analytics',
  OVERVIEW: {
    path: 'overview',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.analytics.PLATFORM_OVERVIEW,
    description: SUCCESS_MESSAGES.analytics.PLATFORM_OVERVIEW,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired],
  },
  AI_USAGE: {
    path: 'ai-usage',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.analytics.AI_USAGE,
    description: SUCCESS_MESSAGES.analytics.AI_USAGE,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired],
  },
} as const;

export { WORKSPACE_ANALYTICS_ROUTES, PLATFORM_ANALYTICS_ROUTES };
