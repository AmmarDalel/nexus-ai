/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { StateCreator } from 'zustand';
import type { WorkspaceSession } from '@nexus/shared';
import type { TStore } from './';

/* -------------------------------------------------------------------------- */
/*                                   Slice                                    */
/* -------------------------------------------------------------------------- */

/**
 * Who is signed in. Never persisted: after a reload the session is rebuilt from the httpOnly
 * refresh cookie. The access token itself lives outside the store (see session.helper).
 */
export type TAuthSlice = {
  session: WorkspaceSession | null;
  setSession: (session: WorkspaceSession) => void;
  clearSession: () => void;
};

export const createAuthSlice: StateCreator<
  TStore,
  [['zustand/persist', unknown]],
  [],
  TAuthSlice
> = (set) => ({
  session: null,
  setSession: (session) => set({ session }),
  clearSession: () => set({ session: null })
});
