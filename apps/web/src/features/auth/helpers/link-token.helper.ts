/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { z } from 'zod';
import { LINK_TOKEN_LENGTH } from '../constants';

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

/** Search params of a page opened from an email link (?token=…). */
export const linkTokenSearchSchema = z.object({
  token: z
    .string()
    .min(LINK_TOKEN_LENGTH.min)
    .max(LINK_TOKEN_LENGTH.max)
    .optional()
    .catch(undefined)
});

export type LinkTokenSearch = z.infer<typeof linkTokenSearchSchema>;
