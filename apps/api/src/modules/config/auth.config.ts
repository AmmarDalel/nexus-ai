/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const authConfig = registerAs('auth', () => ({
  bcryptRounds: Number(process.env.AUTH_BCRYPT_ROUNDS ?? 12),
  jwtAccessSecret: process.env.JWT_ACCESS_SECRET!,
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET!,
  platformJwtSecret: process.env.PLATFORM_JWT_SECRET!,
  encryptionKey: process.env.ENCRYPTION_KEY!,
}));
export default authConfig;
