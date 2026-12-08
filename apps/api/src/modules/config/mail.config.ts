/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { registerAs } from '@nestjs/config';

/* -------------------------------------------------------------------------- */
/*                                   Config                                   */
/* -------------------------------------------------------------------------- */

const mailConfig = registerAs('mail', () => ({
  host: process.env.MAIL_HOST!,
  port: Number(process.env.MAIL_PORT),
  user: process.env.MAIL_USER || undefined,
  pass: process.env.MAIL_PASS || undefined,
  from: process.env.MAIL_FROM!,
}));
export default mailConfig;
