/* -------------------------------------------------------------------------- */
/*                            Validation messages                             */
/* -------------------------------------------------------------------------- */

export const VALIDATION_MESSAGES = {
  COMMON: {
    MUST_BE_REQUIRED: (field: string) => `${field} is required`,
    MUST_BE_STRING: (field: string) => `${field} must be a string`,
    MUST_BE_EMAIL: (field: string) => `${field} must be a valid email`,
    MUST_BE_BOOLEAN: (field: string) => `${field} must be a boolean`,
    MUST_BE_ENUM: (field: string, values: readonly string[]) =>
      `${field} must be one of: ${values.join(', ')}`,
    MIN_LENGTH: (field: string, n: number) => `${field} must be at least ${n} characters`,
    MAX_LENGTH: (field: string, n: number) => `${field} must be at most ${n} characters`,
  },
  AUTH: {
    WEAK_PASSWORD:
      'password must contain at least 8 characters, an uppercase letter, a digit and a special character',
    CODE_FORMAT: 'code must be 6 digits',
  },
} as const;
