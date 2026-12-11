/* -------------------------------------------------------------------------- */
/*                          Authentication constants                          */
/* -------------------------------------------------------------------------- */

import { AUTH_LINK_TTL } from '@nexus/shared';

// Non-sensitive security settings: versioned here, never in .env.

export const ACCESS_TOKEN_TTL_SECONDS = 15 * 60;

/** Sliding lifetime of a workspace refresh session (renewed on every refresh). */
export const REFRESH_SESSION_TTL_DAYS = 30;
/** Platform sessions are shorter: privileged access. */
export const PLATFORM_REFRESH_SESSION_TTL_HOURS = 12;

/** Validity of the link that confirms a sign-up (and creates the account). */
export const SIGN_UP_REQUEST_TTL_HOURS = AUTH_LINK_TTL.signUpHours;

export const ONE_TIME_TOKEN_TTL_MINUTES = {
  PASSWORD_RESET: AUTH_LINK_TTL.passwordResetMinutes,
  PLATFORM_SIGN_IN: 10,
} as const;

/** Wrong codes accepted before a platform sign-in code is burnt. */
export const PLATFORM_CODE_MAX_ATTEMPTS = 5;

/** Account lockout: failed sign-ins tolerated per email within the window. */
export const SIGN_IN_MAX_FAILURES = 5;
export const SIGN_IN_LOCK_WINDOW_SECONDS = 15 * 60;

/** How long the guard trusts a cached session state before reading the database again. */
export const SESSION_STATE_CACHE_SECONDS = 60;

/** Expired sessions and tokens are kept this long for investigations, then purged. */
export const EXPIRED_CREDENTIALS_RETENTION_DAYS = 7;

/** JWT claims shared by both realms. */
export const JWT_ISSUER = 'nexus-ai';
export const JWT_AUDIENCE = { WORKSPACE: 'nexus-web', PLATFORM: 'nexus-admin' } as const;

/** Refresh cookies: one per realm, scoped to the realm's auth routes. */
export const AUTH_COOKIES = {
  WORKSPACE: { name: 'nexus_rt', path: 'auth' },
  PLATFORM: { name: 'nexus_prt', path: 'platform/auth' },
} as const;

/** Per-route rate limits (on top of the global limit), per IP. */
export const AUTH_THROTTLE = {
  SIGN_UP: { default: { limit: 5, ttl: 10 * 60_000 } },
  SIGN_IN: { default: { limit: 10, ttl: 60_000 } },
  EMAIL: { default: { limit: 3, ttl: 10 * 60_000 } },
  TOKEN: { default: { limit: 10, ttl: 60_000 } },
} as const;
