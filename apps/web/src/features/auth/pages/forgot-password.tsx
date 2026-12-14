/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Head } from '@shared/components/seo';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { forgotPassword } from '../api/forgot-password';
import { ForgotPasswordForm } from '../components/forgot-password/forgot-password-form';
import { AuthHeading } from '../components/ui/auth-heading';
import { AuthScreen } from '../components/ui/auth-screen';
import { BackLink } from '../components/ui/back-link';
import { LinkSentPanel } from '../components/ui/link-sent-panel';
import { RESET_LINK_TTL_MINUTES } from '../constants';
import { textLinkClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const [sentTo, setSentTo] = useState<string | null>(null);

  if (sentTo) {
    return (
      <>
        <Head title={t('auth.forgotPassword.sentTitle')} />
        <LinkSentPanel
          title={t('auth.forgotPassword.sentTitle')}
          subtitle={t('auth.forgotPassword.sentSubtitle')}
          email={sentTo}
          validity={{ minutes: RESET_LINK_TTL_MINUTES }}
          onResend={() => forgotPassword({ email: sentTo })}
          secondaryAction={
            <Link to={AUTH_ROUTES.signIn} className={textLinkClass()}>
              {t('auth.layout.backToSignIn')}
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <Head title={t('auth.forgotPassword.seo')} />
      <AuthScreen>
        <BackLink>{t('auth.layout.backToSignIn')}</BackLink>
        <AuthHeading
          title={t('auth.forgotPassword.title')}
          subtitle={t('auth.forgotPassword.subtitle', {
            minutes: RESET_LINK_TTL_MINUTES
          })}
        />
        <ForgotPasswordForm onSent={setSentTo} />
      </AuthScreen>
    </>
  );
}
