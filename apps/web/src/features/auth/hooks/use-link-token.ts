/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useEffect, useState } from 'react';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

export type LinkFlow = 'verify-email' | 'reset-password' | 'invitation';

const storageKey = (flow: LinkFlow) => `nexus-link:${flow}`;

/**
 * One-time token of an email link.
 * The token is removed from the address bar as soon as the page opens (history, shared screens,
 * Referer) and kept in sessionStorage for this tab only, so a reload does not break the flow.
 * `consume` forgets it once the flow is complete.
 */
export function useLinkToken(
  flow: LinkFlow,
  urlToken: string | undefined,
  stripFromUrl: () => void
) {
  const [token] = useState<string | null>(() => {
    try {
      if (urlToken) {
        sessionStorage.setItem(storageKey(flow), urlToken);
        return urlToken;
      }
      return sessionStorage.getItem(storageKey(flow));
    } catch {
      // Storage disabled (private mode policies): the token from the URL still works.
      return urlToken ?? null;
    }
  });

  useEffect(() => {
    if (urlToken) stripFromUrl();
  }, [urlToken, stripFromUrl]);

  const consume = useCallback(() => {
    try {
      sessionStorage.removeItem(storageKey(flow));
    } catch {
      // Nothing to clean up.
    }
  }, [flow]);

  return { token, consume };
}
