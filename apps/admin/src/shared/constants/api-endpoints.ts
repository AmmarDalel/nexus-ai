/* -------------------------------------------------------------------------- */
/*                                API endpoints                               */
/* -------------------------------------------------------------------------- */

// Paths relative to the API base URL (env.api.baseUrl).

export const PLATFORM_AUTH_ENDPOINTS = {
  signIn: '/platform/auth/sign-in',
  verifyCode: '/platform/auth/verify-code',
  refresh: '/platform/auth/refresh',
  signOut: '/platform/auth/sign-out',
  me: '/platform/auth/me'
} as const;
