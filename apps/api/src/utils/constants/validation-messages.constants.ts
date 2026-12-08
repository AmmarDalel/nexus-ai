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
} as const;
