import { Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@shared/components/ui';

/** Bascule FR / EN. */
export function LanguageSwitch() {
  const { i18n, t } = useTranslation();
  const next = i18n.language === 'fr' ? 'en' : 'fr';
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => i18n.changeLanguage(next)}
      aria-label={t('common.language')}
    >
      <Languages /> {i18n.language.toUpperCase()}
    </Button>
  );
}
