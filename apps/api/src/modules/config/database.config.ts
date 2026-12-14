/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';
import { parseRedisUrl } from 'src/utils/helpers/redis-url.helper';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const databaseConfig = registerAs('database', () => ({
  url: process.env.DATABASE_URL!,
  // Validated at startup (env.validation.ts): parsing cannot fail here.
  redis: parseRedisUrl(process.env.REDIS_URL!)!,
}));
export default databaseConfig;
