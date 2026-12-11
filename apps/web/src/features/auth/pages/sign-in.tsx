/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Head } from '@shared/components/seo';
import { AUTH_ROUTES, safeRedirectPath } from '@shared/constants/routes';
import { SignInForm } from '../components/sign-in/sign-in-form';
import { AuthHeading } from '../components/ui/auth-heading';
import { AuthScreen } from '../components/ui/auth-screen';
import { FormAlert } from '../components/ui/form-alert';
import { AuthFootnote } from '../components/ui/auth-footnote';
import { textLinkClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/auth/_guest/sign-in/');

export default function SignInPage() {
  const { t } = useTranslation();
  const { redirect, reason } = route.useSearch();
  const navigate = useNavigate();

  return (
    <>
      <Head title={t('auth.signIn.seo')} />
      <AuthScreen>
        <AuthHeading
          title={t('auth.signIn.title')}
          subtitle={t('auth.signIn.subtitle')}
        />
        {reason === 'expired' && (
          <FormAlert tone="info">{t('auth.signIn.sessionExpired')}</FormAlert>
        )}
        <SignInForm
          onSuccess={() =>
            void navigate({ href: safeRedirectPath(redirect), replace: true })
          }
        />
        <AuthFootnote>
          {t('auth.signIn.noAccount')}{' '}
          <Link to={AUTH_ROUTES.signUp} className={textLinkClass()}>
            {t('auth.signIn.createWorkspace')}
          </Link>
        </AuthFootnote>
      </AuthScreen>
    </>
  );
}
