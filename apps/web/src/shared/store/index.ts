import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import { TUiSlice, createUiSlice, partializeUiSlice } from './ui-slice.ts';

export type TStore = TUiSlice;

export const useStore = create<TStore>()(
  devtools(
    immer(
      persist(
        (...a) => ({
          ...createUiSlice(...a)
        }),
        {
          name: 'nexus-web-store',
          storage: createJSONStorage(() => localStorage),
          partialize: (s: TStore) => ({
            ...partializeUiSlice(s)
          })
        }
      )
    )
  )
);
