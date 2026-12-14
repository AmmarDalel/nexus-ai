/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';
import { parseTrustProxy } from 'src/utils/helpers/trust-proxy.helper';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const appConfig = registerAs('app', () => ({
  env: process.env.NODE_ENV!,
  port: Number(process.env.PORT ?? 3000),
  globalPrefix: process.env.GLOBAL_PREFIX ?? 'api',
  // Validated at startup (env.validation): never null here.
  trustProxy: parseTrustProxy(process.env.TRUST_PROXY ?? 'loopback')!,
  webAppUrl: process.env.WEB_APP_URL!,
  adminAppUrl: process.env.ADMIN_APP_URL!,
  corsOrigins: [process.env.WEB_APP_URL!, process.env.ADMIN_APP_URL!],
}));
export default appConfig;
