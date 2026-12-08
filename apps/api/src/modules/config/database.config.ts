/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const databaseConfig = registerAs('database', () => ({
  url: process.env.DATABASE_URL!,
  redisUrl: process.env.REDIS_URL!,
}));
export default databaseConfig;
