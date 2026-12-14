/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { ensureSession } from '@shared/helpers/session.helper';

/* -------------------------------------------------------------------------- */
/*                               Pathless Route                               */
/* -------------------------------------------------------------------------- */

/** Every console page requires a platform session; otherwise sign in, then come back here. */
export const Route = createFileRoute('/_dashboard')({
  beforeLoad: async ({ location }) => {
    const session = await ensureSession({ waitForApi: true });
    if (!session) {
      throw redirect({
        to: AUTH_ROUTES.signIn,
        search: { redirect: location.href },
        replace: true
      });
    }
    return { session };
  }
});
