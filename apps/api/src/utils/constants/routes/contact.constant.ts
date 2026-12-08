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
const WORKSPACE_CONTACT_ROUTES = {
  BASE: 'contacts',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.contact.GET_ALL,
    description: SUCCESS_MESSAGES.contact.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  FIND_ONE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.contact.GET_ONE,
    description: SUCCESS_MESSAGES.contact.GET_ONE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.contact.contactNotFound,
    ],
  },
  UPDATE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.contact.UPDATE,
    description: SUCCESS_MESSAGES.contact.UPDATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.contact.contactNotFound,
    ],
  },
  ADD_NOTE: {
    path: ':id/notes',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.contact.ADD_NOTE,
    description: SUCCESS_MESSAGES.contact.ADD_NOTE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.contact.contactNotFound,
    ],
  },
  MERGE: {
    path: 'merge',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.contact.MERGE,
    description: SUCCESS_MESSAGES.contact.MERGE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.contact.contactNotFound,
      ERRORS.contact.cannotMergeSameContact,
    ],
  },
} as const;

export { WORKSPACE_CONTACT_ROUTES };
