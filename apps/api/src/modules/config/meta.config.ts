/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const metaConfig = registerAs('meta', () => ({
  appId: process.env.META_APP_ID || undefined,
  appSecret: process.env.META_APP_SECRET || undefined,
  verifyToken: process.env.META_VERIFY_TOKEN!,
  graphVersion: process.env.META_GRAPH_VERSION ?? 'v23.0',
}));
export default metaConfig;
