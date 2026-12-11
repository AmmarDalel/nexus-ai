/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef } from 'react';
import { useNavigate, useRouterState } from '@tanstack/react-router';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { useStore } from '@shared/store';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/**
 * Leaves the private area as soon as the session ends while a page is open: expired refresh
 * session, sign-out in another tab, suspended account…
 * A voluntary sign-out (see sessionEndReason) lands on the sign-in page without the "expired" notice.
 */
export function useSessionGuard() {
  const session = useStore((s) => s.session);
  const navigate = useNavigate();
  const href = useRouterState({ select: (s) => s.location.href });
  const hadSession = useRef(!!session);

  useEffect(() => {
    if (session) {
      hadSession.current = true;
      return;
    }
    if (!hadSession.current) return;
    hadSession.current = false;
    const voluntary = sessionEndReason.consume() === 'signed-out';
    void navigate({
      to: AUTH_ROUTES.signIn,
      search: voluntary ? {} : { redirect: href, reason: 'expired' },
      replace: true
    });
    // Only the end of the session matters, not every location change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, navigate]);
}

/** Why the session ended in this tab: read once by the guard. */
export const sessionEndReason = (() => {
  let reason: 'signed-out' | null = null;
  return {
    set: (value: 'signed-out') => {
      reason = value;
    },
    consume: () => {
      const value = reason;
      reason = null;
      return value;
    }
  };
})();
