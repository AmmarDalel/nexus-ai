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
const WORKSPACE_MEMBER_ROUTES = {
  BASE: 'members',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.member.GET_ALL,
    description: SUCCESS_MESSAGES.member.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  INVITE: {
    path: 'invitations',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.member.INVITE,
    description: SUCCESS_MESSAGES.member.INVITE,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  REVOKE_INVITATION: {
    path: 'invitations/:id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.member.REVOKE_INVITATION,
    description: SUCCESS_MESSAGES.member.REVOKE_INVITATION,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.member.invitationNotFound,
    ],
  },
  UPDATE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.member.UPDATE,
    description: SUCCESS_MESSAGES.member.UPDATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.member.memberNotFound,
      ERRORS.member.cannotEditOwner,
      ERRORS.member.cannotEditSelf,
    ],
  },
  REMOVE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.member.REMOVE,
    description: SUCCESS_MESSAGES.member.REMOVE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.member.memberNotFound,
      ERRORS.member.cannotEditOwner,
      ERRORS.member.cannotEditSelf,
    ],
  },
} as const;

export { WORKSPACE_MEMBER_ROUTES };
