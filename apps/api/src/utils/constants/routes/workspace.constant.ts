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
const WORKSPACE_TENANT_ROUTES = {
  BASE: 'workspace',
  GET: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.GET,
    description: SUCCESS_MESSAGES.workspace.GET,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  UPDATE: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.UPDATE,
    description: SUCCESS_MESSAGES.workspace.UPDATE,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  TRANSFER_OWNERSHIP: {
    path: 'transfer-ownership',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.TRANSFER,
    description: SUCCESS_MESSAGES.workspace.TRANSFER,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.workspace.invalidTransferTarget,
    ],
  },
} as const;

const PLATFORM_TENANT_ROUTES = {
  BASE: 'platform/workspaces',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.GET_ALL,
    description: SUCCESS_MESSAGES.workspace.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.platformAuthRequired],
  },
  FIND_ONE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.GET,
    description: SUCCESS_MESSAGES.workspace.GET,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
    ],
  },
  CREATE: {
    path: '',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.workspace.CREATE,
    description: SUCCESS_MESSAGES.workspace.CREATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.slugAlreadyUsed,
    ],
  },
  CHANGE_PLAN: {
    path: ':id/plan',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.CHANGE_PLAN,
    description: SUCCESS_MESSAGES.workspace.CHANGE_PLAN,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
    ],
  },
  SUSPEND: {
    path: ':id/suspend',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.SUSPEND,
    description: SUCCESS_MESSAGES.workspace.SUSPEND,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
      ERRORS.workspace.invalidStatusTransition,
    ],
  },
  REACTIVATE: {
    path: ':id/reactivate',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.REACTIVATE,
    description: SUCCESS_MESSAGES.workspace.REACTIVATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
      ERRORS.workspace.invalidStatusTransition,
    ],
  },
  DEACTIVATE: {
    path: ':id/deactivate',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.workspace.DEACTIVATE,
    description: SUCCESS_MESSAGES.workspace.DEACTIVATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
      ERRORS.workspace.slugConfirmationMismatch,
      ERRORS.workspace.invalidStatusTransition,
    ],
  },
  EXCEPTIONAL_ACCESS: {
    path: ':id/exceptional-access',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.workspace.EXCEPTIONAL_ACCESS,
    description: SUCCESS_MESSAGES.workspace.EXCEPTIONAL_ACCESS,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.platformAuthRequired,
      ERRORS.workspace.workspaceNotFound,
    ],
  },
} as const;

export { WORKSPACE_TENANT_ROUTES, PLATFORM_TENANT_ROUTES };
