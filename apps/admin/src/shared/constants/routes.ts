/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

export const AUTH_ROUTES = {
  signIn: '/sign-in'
} as const;

export const APP_ROUTES = {
  home: '/'
} as const;

/**
 * Where to go after signing in: only a path of this app (starting with a single "/"), never an
 * absolute or protocol-relative URL that would turn the sign-in page into an open redirect.
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== 'string') return APP_ROUTES.home;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\'))
    return APP_ROUTES.home;
  if (value.startsWith(AUTH_ROUTES.signIn)) return APP_ROUTES.home;
  return value;
}
