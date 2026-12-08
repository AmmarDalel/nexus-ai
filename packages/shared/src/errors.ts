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
    validation: { code: 1003, message: 'Validation error', status: 400 },
    unexpectedError: {
      code: 1004,
      message: 'An unexpected error occurred. Please try again later',
      status: 500,
    },
    tooManyRequests: { code: 1005, message: 'Too many requests, please slow down', status: 429 },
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
