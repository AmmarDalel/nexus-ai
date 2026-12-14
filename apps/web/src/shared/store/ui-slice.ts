/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { StateCreator } from 'zustand';
import type { TStore } from './';

/* -------------------------------------------------------------------------- */
/*                                   Slice                                    */
/* -------------------------------------------------------------------------- */

export type Theme = 'light' | 'dark';

/** Layout of the member list on the team page. */
export type TeamView = 'list' | 'grid';

export type TUiSlice = {
  theme: Theme;
  sidebarCollapsed: boolean;
  teamView: TeamView;
  setTheme: (theme: Theme) => void;
  toggleSidebar: () => void;
  setTeamView: (view: TeamView) => void;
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
  teamView: 'list',
  setTheme: (theme) => set({ theme }),
  toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
  setTeamView: (teamView) => set({ teamView })
});

export const partializeUiSlice = (s: TUiSlice) => ({
  theme: s.theme,
  sidebarCollapsed: s.sidebarCollapsed,
  teamView: s.teamView
});
