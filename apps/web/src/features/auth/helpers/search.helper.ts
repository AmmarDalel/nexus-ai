/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Schemas                                  */
/* -------------------------------------------------------------------------- */

/**
 * Sign-in search params. `redirect` is only ever used through safeRedirectPath; `reason` explains
 * why the user landed here. Invalid values are dropped instead of breaking the page.
 */
export const signInSearchSchema = z.object({
  redirect: z.string().max(2048).optional().catch(undefined),
  reason: z.enum(['expired']).optional().catch(undefined)
});

export type SignInSearch = z.infer<typeof signInSearchSchema>;
