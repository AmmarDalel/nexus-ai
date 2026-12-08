import { useEffect } from 'react';
import { useStore } from '@shared/store';

/** Applies the theme (.dark class on <html>). */
export function useApplyTheme() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
}
