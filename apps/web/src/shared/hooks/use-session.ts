/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMemo } from 'react';
import { useStore } from '@shared/store';
import { decodeSession } from '@shared/store/auth-slice';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/** Session courante (déchiffrée), recalculée seulement quand elle change. */
export function useSession() {
  const authenticatedUser = useStore((s) => s.authenticatedUser);
  return useMemo(() => decodeSession(authenticatedUser), [authenticatedUser]);
}
