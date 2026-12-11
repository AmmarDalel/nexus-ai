/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { env } from '@configs/env';

/* -------------------------------------------------------------------------- */
/*                                 Legal links                                */
/* -------------------------------------------------------------------------- */

/** Public pages of the marketing site, opened in a new tab. */
export const LEGAL_LINKS = {
  terms: `${env.site.url}/legal/terms`,
  privacy: `${env.site.url}/legal/privacy`,
  help: `${env.site.url}/help`
} as const;
