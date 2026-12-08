import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import {
  TAuthSlice,
  createAuthSlice,
  partializeAuthSlice
} from './auth-slice.ts';
import { TUiSlice, createUiSlice, partializeUiSlice } from './ui-slice.ts';

export type TStore = TAuthSlice & TUiSlice;

export const useStore = create<TStore>()(
  devtools(
    immer(
      persist(
        (...a) => ({
          ...createAuthSlice(...a),
          ...createUiSlice(...a)
        }),
        {
          name: 'nexus-admin-store',
          storage: createJSONStorage(() => localStorage),
          partialize: (s: TStore) => ({
            ...partializeAuthSlice(s),
            ...partializeUiSlice(s)
          })
        }
      )
    )
  )
);
