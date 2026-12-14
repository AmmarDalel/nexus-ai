/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

// Distinct secrets per realm: a workspace token can never be verified as a platform token.
const authConfig = registerAs('auth', () => ({
  workspaceAccessSecret: process.env.JWT_ACCESS_SECRET!,
  platformAccessSecret: process.env.PLATFORM_JWT_ACCESS_SECRET!,
  /** Secure cookies everywhere except local development over plain http. */
  secureCookies: process.env.NODE_ENV !== 'development',
}));
export default authConfig;
