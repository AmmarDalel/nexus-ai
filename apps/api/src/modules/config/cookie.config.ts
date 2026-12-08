/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const cookieConfig = registerAs('cookie', () => ({
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
}));
export default cookieConfig;
