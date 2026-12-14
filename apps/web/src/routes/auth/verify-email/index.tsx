/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute } from '@tanstack/react-router';
import { linkTokenSearchSchema } from '@features/auth/helpers/link-token.helper';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute('/auth/verify-email/')({
  validateSearch: linkTokenSearchSchema
});
