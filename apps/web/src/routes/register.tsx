/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

/** Common address typed by hand: leads to the sign-up page. */
export const Route = createFileRoute('/register')({
  beforeLoad: () => {
    throw redirect({ to: AUTH_ROUTES.signUp, replace: true });
  }
});
