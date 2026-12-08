/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpStatus } from '@nestjs/common';
import { SUCCESS_MESSAGES } from 'src/utils/constants/success-messages.constants';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

// Source of truth: path, HTTP status, success message and Swagger description.
export const HEALTH_ROUTES = {
  BASE: 'health',
  CHECK: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.common.HEALTH,
    description: 'Report the availability of the API and its dependencies',
  },
} as const;
