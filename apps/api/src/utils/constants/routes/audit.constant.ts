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
const PLATFORM_AUDIT_ROUTES = {
  BASE: 'platform/audit-logs',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.audit.GET_ALL,
    description: SUCCESS_MESSAGES.audit.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired],
  },
} as const;

export { PLATFORM_AUDIT_ROUTES };
