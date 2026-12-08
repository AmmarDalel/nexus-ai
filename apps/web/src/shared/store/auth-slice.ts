/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { StateCreator } from 'zustand';
import type { WorkspaceSession } from '@nexus/shared';
import { apiClient } from '@lib/api-client';
import { CryptoJs } from '@shared/helpers/crypto-js.helper';
import type { TStore } from './';

/* -------------------------------------------------------------------------- */
/*                                   Slice                                    */
/* -------------------------------------------------------------------------- */

const cryptoJs = new CryptoJs();

type TAuthData = {
  accessToken: string;
  session: WorkspaceSession;
};

type TSignInArgs = TAuthData;

export type TAuthSlice = {
  /** Session chiffrée (access token + profil). Le refresh token reste dans un cookie httpOnly. */
  authenticatedUser: string | null;
  signIn: (args: TSignInArgs) => void;
  getAuthAccessToken: () => string | null;
  setAuthAccessToken: (accessToken: string) => void;
  getSession: () => WorkspaceSession | null;
  updateSession: (session: WorkspaceSession) => void;
  signOut: () => Promise<void>;
  clearAuth: () => void;
};

export type TPersistedAuthSlice = Pick<TAuthSlice, 'authenticatedUser'>;

const read = (ciphertext: string | null): TAuthData | null => {
  if (!ciphertext) return null;
  try {
    return cryptoJs.decrypt<TAuthData>({ ciphertext });
  } catch {
    return null;
  }
};

export const createAuthSlice: StateCreator<
  TStore,
  [['zustand/persist', unknown]],
  [],
  TAuthSlice
> = (set, get): TAuthSlice => ({
  authenticatedUser: null,

  signIn: ({ accessToken, session }) => {
    set({
      authenticatedUser: cryptoJs.encrypt({ data: { accessToken, session } })
    });
  },

  getAuthAccessToken: () => read(get().authenticatedUser)?.accessToken ?? null,

  setAuthAccessToken: (accessToken) => {
    const current = read(get().authenticatedUser);
    if (!current) return;
    set({
      authenticatedUser: cryptoJs.encrypt({ data: { ...current, accessToken } })
    });
  },

  getSession: () => read(get().authenticatedUser)?.session ?? null,

  updateSession: (session) => {
    const current = read(get().authenticatedUser);
    if (!current) return;
    set({
      authenticatedUser: cryptoJs.encrypt({ data: { ...current, session } })
    });
  },

  signOut: async () => {
    try {
      await apiClient.post('/auth/sign-out');
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      set({ authenticatedUser: null });
    }
  },

  clearAuth: () => set({ authenticatedUser: null })
});

// Persist State
export const partializeAuthSlice = (s: TAuthSlice): TPersistedAuthSlice => ({
  authenticatedUser: s.authenticatedUser
});

/** Lecture synchrone de la session pour les composants. */
export const decodeSession = (ciphertext: string | null) =>
  read(ciphertext)?.session ?? null;
