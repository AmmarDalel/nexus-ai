/* -------------------------------------------------------------------------- */
/*                    Catalogue des erreurs (fichier généré)                  */
/* -------------------------------------------------------------------------- */
// Source unique partagée par l'API (AppException) et les apps (traduction par code).
// Un code n'est jamais réutilisé ni renuméroté. Une plage de 1000 par domaine.

export interface ErrorDefinition {
  readonly code: number;
  readonly message: string;
  readonly status: number;
}

export const ERRORS = {
  nest: {
    notFound: { code: 1000, message: 'Route not found', status: 404 },
    unauthorized: { code: 1001, message: 'Unauthorized', status: 401 },
    accessDenied: { code: 1002, message: 'Access denied, permissions required', status: 403 },
    validation: { code: 1003, message: 'Validation error', status: 400 },
    unexpectedError: {
      code: 1004,
      message: 'An unexpected error occurred. Please try again later',
      status: 500,
    },
    tooManyRequests: { code: 1005, message: 'Too many requests, please slow down', status: 429 },
  },
  auth: {
    wrongCredentials: { code: 2000, message: 'Wrong credentials', status: 401 },
    authRequired: { code: 2001, message: 'Authorization is required', status: 401 },
    invalidRefreshToken: { code: 2002, message: 'Invalid refresh token', status: 401 },
    missingRefreshToken: { code: 2003, message: 'Missing refresh token', status: 401 },
    emailIsAlreadyUsed: { code: 2004, message: 'Email is already used', status: 409 },
    emailIsNotVerified: {
      code: 2005,
      message: 'Email is not verified, a new code has been sent',
      status: 403,
    },
    invalidCode: { code: 2006, message: 'Invalid or expired code', status: 400 },
    invalidOrExpiredLink: {
      code: 2007,
      message: 'This link is invalid or has expired',
      status: 400,
    },
    accountSuspended: {
      code: 2008,
      message: 'Your access to this workspace is suspended',
      status: 403,
    },
    noActiveWorkspace: { code: 2009, message: 'No active workspace for this account', status: 403 },
    workspaceSuspended: { code: 2010, message: 'This workspace is suspended', status: 403 },
    platformAuthRequired: { code: 2011, message: 'Platform session is required', status: 401 },
    invitationInvalid: { code: 2012, message: 'This invitation is no longer valid', status: 404 },
    samePassword: {
      code: 2013,
      message: 'New password must be different from the old one',
      status: 400,
    },
  },
  member: {
    memberNotFound: { code: 3000, message: 'Member not found', status: 404 },
    cannotEditOwner: { code: 3001, message: 'The owner cannot be modified', status: 403 },
    cannotEditSelf: { code: 3002, message: 'You cannot modify your own access', status: 400 },
    alreadyMember: { code: 3003, message: 'This person is already a member', status: 409 },
    invitationNotFound: { code: 3004, message: 'Invitation not found', status: 404 },
  },
  workspace: {
    workspaceNotFound: { code: 4000, message: 'Workspace not found', status: 404 },
    slugAlreadyUsed: { code: 4001, message: 'This identifier is already used', status: 409 },
    invalidTransferTarget: {
      code: 4002,
      message: 'Invalid ownership transfer target',
      status: 400,
    },
    slugConfirmationMismatch: {
      code: 4003,
      message: 'The confirmation does not match the workspace identifier',
      status: 400,
    },
    invalidStatusTransition: {
      code: 4004,
      message: 'This status change is not allowed',
      status: 409,
    },
  },
  channel: {
    channelNotFound: { code: 5000, message: 'Channel not found', status: 404 },
    unsupportedChannel: { code: 5001, message: 'Unsupported channel', status: 400 },
    widgetNotFound: { code: 5002, message: 'Unknown widget', status: 404 },
    widgetDisabled: { code: 5003, message: 'This widget is disabled', status: 403 },
    invalidWebhookSignature: { code: 5004, message: 'Invalid webhook signature', status: 403 },
    oauthStateExpired: {
      code: 5005,
      message: 'The connection session has expired, please retry',
      status: 400,
    },
    oauthDenied: { code: 5006, message: 'Authorization was denied by the provider', status: 400 },
    whatsappWindowClosed: {
      code: 5007,
      message: '24h window closed: use an approved template',
      status: 409,
    },
  },
  contact: {
    contactNotFound: { code: 6000, message: 'Contact not found', status: 404 },
    cannotMergeSameContact: { code: 6001, message: 'Choose two different contacts', status: 400 },
  },
  conversation: {
    conversationNotFound: { code: 7000, message: 'Conversation not found', status: 404 },
    assigneeNotFound: { code: 7001, message: 'Assignee not found', status: 404 },
  },
  ai: {
    providerNotConfigured: { code: 9000, message: 'No AI provider is configured', status: 503 },
    providerNotFound: { code: 9001, message: 'AI provider not found', status: 404 },
    providerUnavailable: {
      code: 9002,
      message: 'The AI provider is temporarily unavailable',
      status: 503,
    },
  },
  knowledge: {
    documentNotFound: { code: 10000, message: 'Document not found', status: 404 },
    documentFetchFailed: { code: 10001, message: 'The page could not be fetched', status: 422 },
  },
  automation: {
    workflowNotFound: { code: 11000, message: 'Automation not found', status: 404 },
  },
  notification: {
    notificationNotFound: { code: 12000, message: 'Notification not found', status: 404 },
  },
  storage: {
    storageUnavailable: { code: 14000, message: 'Storage is temporarily unavailable', status: 503 },
    storageObjectNotFound: { code: 14001, message: 'File not found', status: 404 },
  },
} as const satisfies Record<string, Record<string, ErrorDefinition>>;

export type ErrorDomain = keyof typeof ERRORS;

/** Clé i18n d'un code d'erreur : `errors.<domaine>.<cas>`. */
export const ERROR_I18N_KEYS: Record<number, string> = Object.fromEntries(
  Object.entries(ERRORS).flatMap(([domain, items]) =>
    Object.entries(items).map(([key, def]) => [
      (def as ErrorDefinition).code,
      `errors.${domain}.${key}`,
    ]),
  ),
);
