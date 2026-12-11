import { Moon, Sun } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/components/ui';
import { useToggleTheme } from '@shared/hooks/use-theme';
import { useStore } from '@shared/store';

export function ThemeToggle({ className }: { className?: string }) {
  const { t } = useTranslation();
  const theme = useStore((s) => s.theme);
  const toggleTheme = useToggleTheme();

  return (
    <Button
      variant="ghost"
      size="icon"
      className={className}
      onClick={(event) => toggleTheme(event.currentTarget)}
      aria-label={`${t('common.theme')} : ${theme === 'dark' ? t('common.light') : t('common.dark')}`}
    >
      {theme === 'dark' ? <Sun /> : <Moon />}
    </Button>
  );
}
