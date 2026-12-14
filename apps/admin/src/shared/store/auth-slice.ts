/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { StateCreator } from 'zustand';
import type { PlatformAdminProfile } from '@nexus/shared';
import type { TStore } from './';

/* -------------------------------------------------------------------------- */
/*                                   Slice                                    */
/* -------------------------------------------------------------------------- */

/**
 * Signed-in platform admin. Never persisted: after a reload the session is rebuilt from the
 * httpOnly refresh cookie. The access token itself lives outside the store (see session.helper).
 */
export type TAuthSlice = {
  admin: PlatformAdminProfile | null;
  setAdmin: (admin: PlatformAdminProfile) => void;
  clearAdmin: () => void;
};

export const createAuthSlice: StateCreator<
  TStore,
  [['zustand/persist', unknown]],
  [],
  TAuthSlice
> = (set) => ({
  admin: null,
  setAdmin: (admin) => set({ admin }),
  clearAdmin: () => set({ admin: null })
});
