/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import { AuthLayout } from '@features/auth/components/layout/auth-layout';

/* -------------------------------------------------------------------------- */
/*                              Auth Lazy Route                               */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/auth')({
  component: AuthLayout
});
