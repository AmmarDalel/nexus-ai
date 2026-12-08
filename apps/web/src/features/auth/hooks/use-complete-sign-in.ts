/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useNavigate } from '@tanstack/react-router';
import type { WorkspaceSession } from '@nexus/shared';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/** Enregistre la session puis ouvre la page demandée avant la connexion (ou le tableau de bord). */
export function useCompleteSignIn() {
  const navigate = useNavigate();
  const signIn = useStore((s) => s.signIn);
  return (
    res: { accessToken: string; session: WorkspaceSession },
    callbackUrl?: string
  ) => {
    signIn({ accessToken: res.accessToken, session: res.session });
    const safe =
      callbackUrl &&
      callbackUrl.startsWith('/') &&
      !callbackUrl.startsWith('//')
        ? callbackUrl
        : '/dashboard';
    navigate({ to: safe });
  };
}
