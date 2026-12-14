/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Link } from '@tanstack/react-router';
import { ShieldCheck } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { ButtonArrow } from '../ui/auth-button';
import { AuthHeading } from '../ui/auth-heading';
import { AuthScreen } from '../ui/auth-screen';
import { authButtonClass, textLinkClass } from '../ui/styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type PasswordUpdatedProps = {
  /** Masked address the confirmation email went to ("i•••s@lumen.fr"). */
  emailHint: string;
};

/**
 * End of the reset: every device is signed out and the owner is told by email. The way back is
 * to sign in; the way out, if this was not them, is a fresh reset.
 */
export function PasswordUpdated({ emailHint }: PasswordUpdatedProps) {
  const { t } = useTranslation();

  return (
    <AuthScreen>
      <AuthHeading
        title={t('auth.resetPassword.doneTitle')}
        subtitle={
          <Trans
            i18nKey="auth.resetPassword.doneSubtitle"
            values={{ email: emailHint }}
            components={{ b: <b className="wrap-anywhere" /> }}
          />
        }
      />
      <Link to={AUTH_ROUTES.signIn} className={authButtonClass()}>
        {t('auth.signIn.submit')}
        <ButtonArrow />
      </Link>
      <p className="flex items-center justify-center gap-2 text-[13.5px] text-muted-foreground">
        <ShieldCheck aria-hidden className="size-4 shrink-0 text-warning" />
        <span>
          {t('auth.resetPassword.doneNotYou')}{' '}
          <Link to={AUTH_ROUTES.forgotPassword} className={textLinkClass()}>
            {t('auth.resetPassword.doneSecure')}
          </Link>
        </span>
      </p>
    </AuthScreen>
  );
}
