/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { SignIn } from '@features/auth/pages/sign-in/sign-in';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_public/auth/')({
  pendingComponent: Loading,
  component: SignIn
});
