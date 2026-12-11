/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useEffect, useRef, useState } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Head } from '@shared/components/seo';
import { APP_ROUTES } from '@shared/constants/routes';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import { useVerifyEmailMutation } from '../api/verify-email';
import { EmailVerified } from '../components/verify-email/email-verified';
import { ResendVerificationForm } from '../components/verify-email/resend-verification-form';
import { VerifyingLink } from '../components/verify-email/verifying-link';
import { AuthButton } from '../components/ui/auth-button';
import { AuthScreen } from '../components/ui/auth-screen';
import { FormAlert } from '../components/ui/form-alert';
import { LinkExpiredPanel } from '../components/ui/link-expired-panel';
import { SIGN_UP_LINK_TTL_HOURS } from '../constants';
import { isDeadLinkError } from '../helpers/auth-error.helper';
import { useLinkToken } from '../hooks/use-link-token';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/auth/verify-email/');

export default function VerifyEmailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const routeNavigate = route.useNavigate();
  const { token: urlToken } = route.useSearch();
  const stripToken = useCallback(
    () => void routeNavigate({ search: {}, replace: true }),
    [routeNavigate]
  );
  const { token, consume } = useLinkToken('verify-email', urlToken, stripToken);
  const [askNewLink, setAskNewLink] = useState(false);

  const verify = useVerifyEmailMutation({
    mutationConfig: {
      onSuccess: consume,
      onError: (error) => {
        if (isDeadLinkError(error)) consume();
      }
    }
  });

  // The link is single-use: confirm it exactly once, even under StrictMode's double effects.
  const started = useRef(false);
  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    verify.mutate(token);
  }, [token, verify]);

  const enterWorkspace = useCallback(
    () => void navigate({ to: APP_ROUTES.home, replace: true }),
    [navigate]
  );

  const head = <Head title={t('auth.verifyEmail.seo')} />;

  if (verify.isSuccess) {
    return (
      <>
        {head}
        <EmailVerified
          firstName={verify.data.session.user.name.split(/\s+/)[0] ?? ''}
          onContinue={enterWorkspace}
        />
      </>
    );
  }

  if (askNewLink) {
    return (
      <>
        {head}
        <ResendVerificationForm />
      </>
    );
  }

  if (!token || (verify.isError && isDeadLinkError(verify.error))) {
    return (
      <>
        {head}
        <LinkExpiredPanel
          title={t('auth.verifyEmail.expiredTitle')}
          subtitle={t('auth.verifyEmail.expiredSubtitle', {
            hours: SIGN_UP_LINK_TTL_HOURS
          })}
          action={
            <AuthButton
              type="button"
              shape="pill"
              className="h-[52px] text-base"
              onClick={() => setAskNewLink(true)}
            >
              {t('auth.verifyEmail.expiredAction')}
            </AuthButton>
          }
        />
      </>
    );
  }

  if (verify.isError) {
    // Network or server issue: the link may still be valid, let the user try again.
    return (
      <>
        {head}
        <AuthScreen>
          <FormAlert>{getApiErrorMessage(verify.error)}</FormAlert>
          <AuthButton type="button" onClick={() => verify.mutate(token)}>
            {t('common.retry')}
          </AuthButton>
        </AuthScreen>
      </>
    );
  }

  return (
    <>
      {head}
      <VerifyingLink
        title={t('auth.verifyEmail.pending')}
        hint={t('auth.verifyEmail.pendingHint')}
      />
    </>
  );
}
