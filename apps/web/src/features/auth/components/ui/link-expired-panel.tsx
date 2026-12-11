/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { AuthHeading } from './auth-heading';
import { AuthScreen } from './auth-screen';
import { StatusHero } from './status-hero';
import { textLinkClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type LinkExpiredPanelProps = {
  title: string;
  subtitle: ReactNode;
  /** Main way out (e.g. "Get a new link"); omitted when the user cannot fix it alone. */
  action?: ReactNode;
};

/** Dead end of an email link (expired, already used, unknown): explains and offers a way out. */
export function LinkExpiredPanel({
  title,
  subtitle,
  action
}: LinkExpiredPanelProps) {
  const { t } = useTranslation();
  return (
    <AuthScreen width="wide" align="center" className="gap-[26px]">
      <StatusHero icon={LockKeyhole} tone="warning" />
      <AuthHeading title={title} subtitle={subtitle} align="center" />
      <div className="mt-1 grid justify-items-center gap-[18px]">
        {action}
        <Link
          to={AUTH_ROUTES.signIn}
          className={textLinkClass(
            'text-[15px] text-muted-foreground underline decoration-1 underline-offset-4 hover:text-foreground'
          )}
        >
          {t('auth.layout.backToSignIn')}
        </Link>
      </div>
    </AuthScreen>
  );
}
