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
const WORKSPACE_CONVERSATION_ROUTES = {
  BASE: 'conversations',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.conversation.GET_ALL,
    description: SUCCESS_MESSAGES.conversation.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  FIND_ONE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.conversation.GET_ONE,
    description: SUCCESS_MESSAGES.conversation.GET_ONE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.conversation.conversationNotFound,
    ],
  },
  UPDATE: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.conversation.UPDATE,
    description: SUCCESS_MESSAGES.conversation.UPDATE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.conversation.conversationNotFound,
      ERRORS.conversation.assigneeNotFound,
    ],
  },
} as const;

const WORKSPACE_MESSAGE_ROUTES = {
  BASE: 'conversations/:conversationId/messages',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.message.GET_ALL,
    description: SUCCESS_MESSAGES.message.GET_ALL,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.conversation.conversationNotFound,
    ],
  },
  SEND: {
    path: '',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.message.SEND,
    description: SUCCESS_MESSAGES.message.SEND,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.conversation.conversationNotFound,
    ],
  },
} as const;

const WORKSPACE_COPILOT_ROUTES = {
  BASE: 'conversations/:conversationId/copilot',
  RUN: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.ai.COPILOT,
    description: SUCCESS_MESSAGES.ai.COPILOT,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.conversation.conversationNotFound,
      ERRORS.ai.providerNotConfigured,
      ERRORS.ai.providerUnavailable,
    ],
  },
} as const;

export { WORKSPACE_CONVERSATION_ROUTES, WORKSPACE_MESSAGE_ROUTES, WORKSPACE_COPILOT_ROUTES };
