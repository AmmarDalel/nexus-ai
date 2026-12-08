/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                               Pathless Route                               */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute('/_private')({
  beforeLoad: ({ location }) => {
    const session = useStore.getState().getSession();

    if (!session) {
      throw redirect({
        to: '/auth',
        search: { callbackUrl: location.pathname }
      });
    }

    return { session };
  }
});
