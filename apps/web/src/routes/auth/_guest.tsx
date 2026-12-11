/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { APP_ROUTES } from '@shared/constants/routes';
import { ensureSession } from '@shared/helpers/session.helper';

/* -------------------------------------------------------------------------- */
/*                                 Guest Guard                                */
/* -------------------------------------------------------------------------- */

/** Sign-in, sign-up and forgot password: a signed-in user goes straight to the app. */
export const Route = createFileRoute('/auth/_guest')({
  beforeLoad: async () => {
    if (await ensureSession()) {
      throw redirect({ to: APP_ROUTES.home, replace: true });
    }
  }
});
