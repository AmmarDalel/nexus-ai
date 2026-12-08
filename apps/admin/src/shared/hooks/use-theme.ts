import { useEffect } from 'react';
import { useStore } from '@shared/store';

/** Applique le thème (classe .dark sur <html>). */
export function useApplyTheme() {
  const theme = useStore((s) => s.theme);
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);
}
