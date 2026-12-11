/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

/** Common address typed by hand: leads to the sign-in page. */
export const Route = createFileRoute('/sign-in')({
  beforeLoad: () => {
    throw redirect({ to: AUTH_ROUTES.signIn, replace: true });
  }
});
