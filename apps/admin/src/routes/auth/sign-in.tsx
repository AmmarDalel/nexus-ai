/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

/** Address of the workspace app, typed on the console by mistake: leads to the sign-in page. */
export const Route = createFileRoute('/auth/sign-in')({
  beforeLoad: () => {
    throw redirect({ to: AUTH_ROUTES.signIn, replace: true });
  }
});
