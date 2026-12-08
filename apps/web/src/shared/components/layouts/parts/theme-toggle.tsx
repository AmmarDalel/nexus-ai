import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/components/ui';
import { useStore } from '@shared/store';

export function ThemeToggle() {
  const { t } = useTranslation();
  const theme = useStore((s) => s.theme);
  const setTheme = useStore((s) => s.setTheme);
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      aria-label={`${t('common.theme')} : ${theme === 'dark' ? t('common.light') : t('common.dark')}`}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}
