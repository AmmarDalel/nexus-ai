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
const WORKSPACE_CHANNEL_ROUTES = {
  BASE: 'channels',
  FIND_ALL: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.GET_ALL,
    description: SUCCESS_MESSAGES.channel.GET_ALL,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  CREATE_WEB_CHAT: {
    path: 'web-chat',
    status: HttpStatus.CREATED,
    responseMessage: SUCCESS_MESSAGES.channel.CREATE_WEB_CHAT,
    description: SUCCESS_MESSAGES.channel.CREATE_WEB_CHAT,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  DISCONNECT: {
    path: ':id',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.DISCONNECT,
    description: SUCCESS_MESSAGES.channel.DISCONNECT,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.channel.channelNotFound,
    ],
  },
} as const;

const WORKSPACE_META_ROUTES = {
  BASE: 'integrations/meta',
  AUTHORIZE: {
    path: 'authorize',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.META_AUTHORIZE,
    description: SUCCESS_MESSAGES.channel.META_AUTHORIZE,
    errors: [ERRORS.nest.validation, ERRORS.auth.authRequired, ERRORS.nest.accessDenied],
  },
  CALLBACK: {
    path: 'callback',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.META_CALLBACK,
    description: SUCCESS_MESSAGES.channel.META_CALLBACK,
    errors: [
      ERRORS.nest.validation,
      ERRORS.auth.authRequired,
      ERRORS.nest.accessDenied,
      ERRORS.channel.oauthStateExpired,
      ERRORS.channel.oauthDenied,
    ],
  },
} as const;

const PUBLIC_WIDGET_ROUTES = {
  BASE: 'widget',
  POST_MESSAGE: {
    path: ':publicKey/messages',
    status: HttpStatus.ACCEPTED,
    responseMessage: SUCCESS_MESSAGES.channel.WIDGET_MESSAGE,
    description: SUCCESS_MESSAGES.channel.WIDGET_MESSAGE,
    errors: [
      ERRORS.nest.validation,
      ERRORS.nest.tooManyRequests,
      ERRORS.channel.widgetNotFound,
      ERRORS.channel.widgetDisabled,
    ],
  },
} as const;

const WEBHOOK_META_ROUTES = {
  BASE: 'webhooks/meta',
  VERIFY: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.WEBHOOK_RECEIVED,
    description: SUCCESS_MESSAGES.channel.WEBHOOK_RECEIVED,
    errors: [ERRORS.nest.accessDenied],
  },
  RECEIVE: {
    path: '',
    status: HttpStatus.OK,
    responseMessage: SUCCESS_MESSAGES.channel.WEBHOOK_RECEIVED,
    description: SUCCESS_MESSAGES.channel.WEBHOOK_RECEIVED,
    errors: [ERRORS.channel.invalidWebhookSignature],
  },
} as const;

export {
  WORKSPACE_CHANNEL_ROUTES,
  WORKSPACE_META_ROUTES,
  PUBLIC_WIDGET_ROUTES,
  WEBHOOK_META_ROUTES,
};
