/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Mail } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { MAIL_PROVIDERS } from '../../constants';
import { authButtonClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** Opens the usual webmails in a new tab, so the user does not lose this page. */
export function MailShortcuts() {
  const { t } = useTranslation();
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {MAIL_PROVIDERS.map((provider) => (
        <a
          key={provider.id}
          href={provider.href}
          target="_blank"
          rel="noopener noreferrer"
          className={authButtonClass({ variant: 'outline', shape: 'pill' })}
        >
          <Mail aria-hidden className="size-[18px] text-muted-foreground" />
          {t(provider.label)}
        </a>
      ))}
    </div>
  );
}
