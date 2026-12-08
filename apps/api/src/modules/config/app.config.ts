/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const appConfig = registerAs('app', () => ({
  env: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 3000),
  globalPrefix: process.env.GLOBAL_PREFIX ?? 'api',
  webAppUrl: process.env.WEB_APP_URL!,
  adminAppUrl: process.env.ADMIN_APP_URL!,
  corsOrigins: [process.env.WEB_APP_URL!, process.env.ADMIN_APP_URL!],
}));
export default appConfig;
