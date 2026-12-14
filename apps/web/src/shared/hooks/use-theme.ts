import { useCallback, useEffect } from 'react';
import { switchThemeWithReveal } from '@shared/helpers/theme-transition.helper';
import { useStore } from '@shared/store';

/** Applies the theme (.dark class on <html>). */
export function useApplyTheme() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
}

/** Switches between light and dark, revealed from `origin` (the control that asked for it). */
export function useToggleTheme() {
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);

  return useCallback(
    (origin?: HTMLElement | null) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      switchThemeWithReveal(() => {
        setTheme(next);
        // Applied right away (not in the effect): the new snapshot must already show it.
        document.documentElement.classList.toggle('dark', next === 'dark');
      }, origin);
    },
    [theme, setTheme]
  );
}
