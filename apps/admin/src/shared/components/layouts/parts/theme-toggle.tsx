import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/components/ui';
import { switchThemeWithReveal } from '@shared/helpers/theme-transition.helper';
import { useStore } from '@shared/store';

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation();
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);

  const toggle = (button: HTMLButtonElement) => {
    const next = theme === 'dark' ? 'light' : 'dark';
    switchThemeWithReveal(() => {
      setTheme(next);
      // Applied right away (not in the effect): the new snapshot must already show it.
      document.documentElement.classList.toggle('dark', next === 'dark');
    }, button);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={(event) => toggle(event.currentTarget)}
      aria-label={`${t('common.theme')} : ${theme === 'dark' ? t('common.light') : t('common.dark')}`}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}
