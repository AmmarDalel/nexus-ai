/* -------------------------------------------------------------------------- */
/*                               Error catalog                                */
/* -------------------------------------------------------------------------- */
// Single source shared by the API (AppException) and the apps (translation by code).
// A code is never reused or renumbered. One range of 1000 codes per domain.

export interface ErrorDefinition {
  readonly code: number;
  readonly message: string;
  readonly status: number;
}

export const ERRORS = {
  nest: {
    notFound: { code: 1000, message: 'Route not found', status: 404 },
    unauthorized: { code: 1001, message: 'Authentication required', status: 401 },
    accessDenied: { code: 1002, message: 'Access denied, permission required', status: 403 },
    validation: { code: 1003, message: 'Validation error', status: 400 },
    unexpectedError: {
      code: 1004,
      message: 'An unexpected error occurred. Please try again later',
      status: 500,
    },
    tooManyRequests: { code: 1005, message: 'Too many requests, please slow down', status: 429 },
    conflict: { code: 1006, message: 'This action conflicts with existing data', status: 409 },
    resourceNotFound: { code: 1007, message: 'Resource not found', status: 404 },
  },
  auth: {
    invalidCredentials: { code: 2000, message: 'Invalid email or password', status: 401 },
    sessionExpired: { code: 2001, message: 'Session expired, please sign in again', status: 401 },
    emailNotVerified: { code: 2002, message: 'Email address is not verified yet', status: 403 },
    accountSuspended: {
      code: 2003,
      message: 'Your access to this workspace is suspended',
      status: 403,
    },
    workspaceSuspended: { code: 2004, message: 'This workspace is suspended', status: 403 },
    invalidOrExpiredLink: {
      code: 2005,
      message: 'This link is invalid or has expired',
      status: 400,
    },
    invalidOrExpiredCode: {
      code: 2006,
      message: 'This code is invalid or has expired',
      status: 400,
    },
    tooManyAttempts: {
      code: 2007,
      message: 'Too many failed attempts, please try again later',
      status: 429,
    },
    wrongCurrentPassword: { code: 2008, message: 'Current password is incorrect', status: 400 },
    samePassword: {
      code: 2009,
      message: 'New password must be different from the current one',
      status: 400,
    },
    weakPassword: { code: 2010, message: 'Password does not meet the security rules', status: 400 },
    invalidOrigin: { code: 2011, message: 'Request origin is not allowed', status: 403 },
  },
  member: {
    memberNotFound: { code: 3000, message: 'Member not found', status: 404 },
    roleNotManageable: {
      code: 3001,
      message: 'You cannot manage a member with this role',
      status: 403,
    },
    cannotManageSelf: { code: 3002, message: 'You cannot change your own access', status: 400 },
    emailAlreadyMember: {
      code: 3003,
      message: 'This person is already a member of this workspace',
      status: 409,
    },
    invitationNotFound: { code: 3004, message: 'Invitation not found', status: 404 },
    /** Shown to the invitee only (who holds the link): never reveals accounts to the inviter. */
    emailAlreadyRegistered: {
      code: 3006,
      message: 'This email address is already used by a Nexus AI account',
      status: 409,
    },
    invitationLimitReached: {
      code: 3007,
      message: 'Daily invitation limit reached, please try again tomorrow',
      status: 429,
    },
  },
  workspace: {
    workspaceNotFound: { code: 4001, message: 'Workspace not found', status: 404 },
    logoRequired: { code: 4002, message: 'Choose an image for the logo', status: 400 },
    logoUnsupported: {
      code: 4003,
      message: 'The logo must be a PNG, JPEG or WebP image',
      status: 415,
    },
    logoTooLarge: { code: 4004, message: 'The logo must not exceed 2 MB', status: 413 },
    logoTooSmall: {
      code: 4005,
      message: 'The logo must be at least 128 × 128 pixels',
      status: 422,
    },
  },
  storage: {
    storageUnavailable: { code: 14000, message: 'Storage is temporarily unavailable', status: 503 },
    storageObjectNotFound: { code: 14001, message: 'File not found', status: 404 },
  },
} as const satisfies Record<string, Record<string, ErrorDefinition>>;

export type ErrorDomain = keyof typeof ERRORS;

/** i18n key of an error code: `errors.<domain>.<case>`. */
export const ERROR_I18N_KEYS: Record<number, string> = Object.fromEntries(
  Object.entries(ERRORS).flatMap(([domain, items]) =>
    Object.entries(items).map(([key, def]) => [
      (def as ErrorDefinition).code,
      `errors.${domain}.${key}`,
    ]),
  ),
);
