/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute } from '@tanstack/react-router';
import { signInSearchSchema } from '@features/auth/helpers/search.helper';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute('/auth/_guest/sign-in/')({
  validateSearch: signInSearchSchema
});
