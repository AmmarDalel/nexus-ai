/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createFileRoute, redirect } from '@tanstack/react-router';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                               Pathless Route                               */
/* -------------------------------------------------------------------------- */

// Déjà connecté : inutile de revoir les écrans de connexion.
const OPEN_WHEN_SIGNED_IN: string[] = [];

export const Route = createFileRoute('/_public')({
  beforeLoad: ({ location }) => {
    const signedIn = !!useStore.getState().getSession();
    if (
      signedIn &&
      !OPEN_WHEN_SIGNED_IN.some((p) => location.pathname.startsWith(p))
    ) {
      throw redirect({ to: '/overview' });
    }
  }
});
