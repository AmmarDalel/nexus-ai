/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Schemas                                  */
/* -------------------------------------------------------------------------- */

/** `redirect` is only ever used through safeRedirectPath; invalid values are dropped. */
export const signInSearchSchema = z.object({
  redirect: z.string().max(2048).optional().catch(undefined),
  reason: z.enum(['expired']).optional().catch(undefined)
});
