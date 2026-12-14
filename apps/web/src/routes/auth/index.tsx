/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

/** /auth on its own leads to the sign-in page. */
export const Route = createFileRoute('/auth/')({
  beforeLoad: () => {
    throw redirect({ to: AUTH_ROUTES.signIn, replace: true });
  }
});
