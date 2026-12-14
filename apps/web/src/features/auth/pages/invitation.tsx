/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useState } from 'react';
import { getRouteApi, Link, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { ERRORS } from '@nexus/shared';
import { Head } from '@shared/components/seo';
import { APP_ROUTES, AUTH_ROUTES } from '@shared/constants/routes';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useInvitationPreview } from '../api/invitation';
import { InvitationForm } from '../components/invitation/invitation-form';
import { InvitationSummary } from '../components/invitation/invitation-summary';
import { VerifyingLink } from '../components/verify-email/verifying-link';
import { ButtonArrow } from '../components/ui/auth-button';
import { AuthButton } from '../components/ui/auth-button';
import { AuthHeading } from '../components/ui/auth-heading';
import { AuthScreen } from '../components/ui/auth-screen';
import { FormAlert } from '../components/ui/form-alert';
import { LinkExpiredPanel } from '../components/ui/link-expired-panel';
import { AuthFootnote } from '../components/ui/auth-footnote';
import { hasErrorCode, isDeadLinkError } from '../helpers/auth-error.helper';
import { useLinkToken } from '../hooks/use-link-token';
import { authButtonClass, textLinkClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/auth/invitation/');

type Dead = 'expired' | 'registered';

const deadReason = (error: unknown): Dead | null => {
  if (isDeadLinkError(error)) return 'expired';
  if (hasErrorCode(error, ERRORS.member.emailAlreadyRegistered))
    return 'registered';
  return null;
};

export default function InvitationPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const routeNavigate = route.useNavigate();
  const { token: urlToken } = route.useSearch();
  const stripToken = useCallback(
    () => void routeNavigate({ search: {}, replace: true }),
    [routeNavigate]
  );
  const { token, consume } = useLinkToken('invitation', urlToken, stripToken);
  const preview = useInvitationPreview(token);
  const [dead, setDead] = useState<Dead | null>(null);

  const reason = dead ?? (preview.isError ? deadReason(preview.error) : null);
  const head = <Head title={t('auth.invitation.seo')} />;

  if (!token || reason === 'expired') {
    return (
      <>
        {head}
        <LinkExpiredPanel
          title={t('auth.invitation.expiredTitle')}
          subtitle={t('auth.invitation.expiredSubtitle')}
        />
      </>
    );
  }

  if (reason === 'registered') {
    return (
      <>
        {head}
        <LinkExpiredPanel
          title={t('auth.invitation.registeredTitle')}
          subtitle={t('auth.invitation.registeredSubtitle')}
          action={
            <Link
              to={AUTH_ROUTES.signIn}
              className={authButtonClass({
                shape: 'pill',
                className: 'h-[52px] text-base'
              })}
            >
              {t('auth.signIn.submit')}
              <ButtonArrow />
            </Link>
          }
        />
      </>
    );
  }

  if (preview.isError) {
    return (
      <>
        {head}
        <AuthScreen>
          <FormAlert>{getApiErrorMessage(preview.error)}</FormAlert>
          <AuthButton type="button" onClick={() => void preview.refetch()}>
            {t('common.retry')}
          </AuthButton>
        </AuthScreen>
      </>
    );
  }

  if (!preview.data) {
    return (
      <>
        {head}
        <VerifyingLink title={t('auth.invitation.loading')} />
      </>
    );
  }

  return (
    <>
      {head}
      <AuthScreen>
        <InvitationSummary preview={preview.data} />
        <AuthHeading
          title={t('auth.invitation.title')}
          subtitle={t('auth.invitation.subtitle')}
        />
        <InvitationForm
          token={token}
          preview={preview.data}
          onAccepted={(signed) => {
            consume();
            showSuccessNotification(
              t('auth.welcome', { workspace: signed.session.workspace.name })
            );
            void navigate({ to: APP_ROUTES.home, replace: true });
          }}
          onUnusable={(error) => {
            const why = deadReason(error);
            if (why) {
              consume();
              setDead(why);
            }
            return !!why;
          }}
        />
        <AuthFootnote>
          {t('auth.invitation.notYou')}{' '}
          <Link to={AUTH_ROUTES.signIn} className={textLinkClass()}>
            {t('auth.layout.backToSignIn')}
          </Link>
        </AuthFootnote>
      </AuthScreen>
    </>
  );
}
