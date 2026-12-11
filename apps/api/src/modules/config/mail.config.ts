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
  /** Public site linked from the footer of every email (help, legal pages). */
  siteUrl: process.env.SITE_URL!.replace(/\/+$/, ''),
  /** Legal name and postal address of the sender, in the footer of every email. */
  legalAddress: process.env.MAIL_LEGAL_ADDRESS?.trim() || undefined,
}));
export default mailConfig;
