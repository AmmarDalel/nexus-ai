/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { AUTH_LINK_PATHS } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                   Routes                                   */
/* -------------------------------------------------------------------------- */

/** Auth pages; those opened from emails come from the shared contract with the API. */
export const AUTH_ROUTES = {
  ...AUTH_LINK_PATHS,
  signUp: '/auth/sign-up'
} as const;

export const APP_ROUTES = {
  home: '/',
  team: '/team',
  teamRoles: '/team/roles',
  teamWorkspace: '/team/workspace',
  teamPlan: '/team/plan'
} as const;

/**
 * Where to go after signing in: only a path of this app (starting with a single "/"), never an
 * absolute or protocol-relative URL that would turn the sign-in page into an open redirect.
 */
export function safeRedirectPath(value: unknown): string {
  if (typeof value !== 'string') return APP_ROUTES.home;
  if (!value.startsWith('/') || value.startsWith('//') || value.includes('\\'))
    return APP_ROUTES.home;
  if (value.startsWith('/auth/')) return APP_ROUTES.home;
  return value;
}
