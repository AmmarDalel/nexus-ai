/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { CookieOptions } from 'express';
import { AUTH_COOKIES } from 'src/utils/constants/auth.constant';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export type AuthCookieRealm = keyof typeof AUTH_COOKIES;

/**
 * Refresh cookie: unreadable by scripts, never sent cross-site, and only sent to the realm's
 * auth routes (it never travels with ordinary API calls).
 */
export function authCookieOptions(
  realm: AuthCookieRealm,
  { globalPrefix, secure }: { globalPrefix: string; secure: boolean },
): CookieOptions {
  return {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: `/${globalPrefix}/${AUTH_COOKIES[realm].path}`,
  };
}
