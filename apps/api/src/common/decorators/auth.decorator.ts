/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { SetMetadata } from '@nestjs/common';

/* -------------------------------------------------------------------------- */
/*                                 Decorators                                 */
/* -------------------------------------------------------------------------- */

// Secure by default: without a decorator, a route requires a workspace access token.
export type AuthRealm = 'public' | 'workspace' | 'platform';
export const AUTH_REALM_KEY = 'authRealm';

/** Reachable without an access token (sign-in, public widget…). */
export const Public = () => SetMetadata(AUTH_REALM_KEY, 'public' satisfies AuthRealm);

/** Reserved to the Nexus AI team: requires a platform access token. */
export const PlatformRoute = () => SetMetadata(AUTH_REALM_KEY, 'platform' satisfies AuthRealm);
