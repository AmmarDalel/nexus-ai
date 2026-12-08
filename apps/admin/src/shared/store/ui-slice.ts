/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { StateCreator } from 'zustand';
import type { TStore } from './';

/* -------------------------------------------------------------------------- */
/*                                   Slice                                    */
/* -------------------------------------------------------------------------- */

export type Theme = 'light' | 'dark';

export type TUiSlice = {
  theme: Theme;
  sidebarCollapsed: boolean;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
};

export const createUiSlice: StateCreator<
  TStore,
  [['zustand/persist', unknown]],
  [],
  TUiSlice
> = (set) => ({
  theme: window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light',
  sidebarCollapsed: false,
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed }))
});

export const partializeUiSlice = (s: TUiSlice) => ({
  theme: s.theme,
  sidebarCollapsed: s.sidebarCollapsed
});
