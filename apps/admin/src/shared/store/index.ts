import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { TAuthSlice, createAuthSlice } from './auth-slice.ts';
import { TUiSlice, createUiSlice, partializeUiSlice } from './ui-slice.ts';

export type TStore = TUiSlice & TAuthSlice;

export const useStore = create<TStore>()(
  devtools(
    immer(
      persist(
        (...a) => ({
          ...createUiSlice(...a),
          ...createAuthSlice(...a)
        }),
        {
          name: 'nexus-admin-store',
          storage: createJSONStorage(() => localStorage),
          // Only UI preferences are persisted: the session never reaches localStorage.
          partialize: (s: TStore) => ({
            ...partializeUiSlice(s)
          })
        }
      )
    ),
    { name: 'nexus-admin', enabled: import.meta.env.DEV }
  )
);
