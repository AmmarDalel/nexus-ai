/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { APP_ROUTES } from '@shared/constants/routes';
import { ensureSession } from '@shared/helpers/session.helper';

/* -------------------------------------------------------------------------- */
/*                                 Guest Guard                                */
/* -------------------------------------------------------------------------- */

/** The sign-in page is for signed-out admins only. */
export const Route = createFileRoute('/_guest')({
  beforeLoad: async () => {
    if (await ensureSession()) {
      throw redirect({ to: APP_ROUTES.home, replace: true });
    }
  }
});
