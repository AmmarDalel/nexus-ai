/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { can } from '@nexus/shared';
import { APP_ROUTES } from '@shared/constants/routes';

/* -------------------------------------------------------------------------- */
/*                                    Route                                   */
/* -------------------------------------------------------------------------- */

/** Team pages are for members who manage the team (the API refuses the others anyway). */
export const Route = createFileRoute('/_dashboard/team')({
  beforeLoad: ({ context }) => {
    if (!can(context.session.role, 'members:manage')) {
      throw redirect({ to: APP_ROUTES.home, replace: true });
    }
  }
});
