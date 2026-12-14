/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Check, Languages } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { type Language, LANGUAGES, currentLanguage } from '@i18n/index';
import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const ENTRIES = Object.entries(LANGUAGES) as [
  Language,
  (typeof LANGUAGES)[Language]
][];

/** Language picker; each language is shown in its own script. */
export function LanguageSwitch({ className }: { className?: string }) {
  const { i18n, t } = useTranslation();
  const active = currentLanguage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={cn(className)}
          aria-label={t('common.language')}
        >
          <Languages /> {active.toUpperCase()}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        {ENTRIES.map(([code, { label }]) => (
          <DropdownMenuItem
            key={code}
            lang={code}
            onSelect={() => void i18n.changeLanguage(code)}
          >
            <span className="flex-1">{label}</span>
            {code === active && <Check className="text-primary" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
