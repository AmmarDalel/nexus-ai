/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback, useState } from 'react';
import { getRouteApi, Link } from '@tanstack/react-router';
import { LockKeyhole } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Head } from '@shared/components/seo';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { PasswordUpdated } from '../components/reset-password/password-updated';
import { ResetPasswordForm } from '../components/reset-password/reset-password-form';
import { ButtonArrow } from '../components/ui/auth-button';
import { AuthHeading } from '../components/ui/auth-heading';
import { AuthScreen } from '../components/ui/auth-screen';
import { LinkExpiredPanel } from '../components/ui/link-expired-panel';
import { StatusHero } from '../components/ui/status-hero';
import { RESET_LINK_TTL_MINUTES } from '../constants';
import { useLinkToken } from '../hooks/use-link-token';
import { authButtonClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/auth/reset-password/');

type Step = 'form' | 'done' | 'expired';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const { token: urlToken } = route.useSearch();
  const navigate = route.useNavigate();
  const stripToken = useCallback(
    () => void navigate({ search: {}, replace: true }),
    [navigate]
  );
  const { token, consume } = useLinkToken(
    'reset-password',
    urlToken,
    stripToken
  );
  const [step, setStep] = useState<Step>(token ? 'form' : 'expired');
  const [emailHint, setEmailHint] = useState('');

  const finish = (next: Exclude<Step, 'form'>) => {
    consume();
    setStep(next);
  };

  if (step === 'done') {
    return (
      <>
        <Head title={t('auth.resetPassword.doneTitle')} />
        <PasswordUpdated emailHint={emailHint} />
      </>
    );
  }

  if (step === 'expired' || !token) {
    return (
      <>
        <Head title={t('auth.resetPassword.expiredTitle')} />
        <LinkExpiredPanel
          title={t('auth.resetPassword.expiredTitle')}
          subtitle={t('auth.resetPassword.expiredSubtitle', {
            minutes: RESET_LINK_TTL_MINUTES
          })}
          action={
            <Link
              to={AUTH_ROUTES.forgotPassword}
              className={authButtonClass({
                shape: 'pill',
                className: 'h-[52px] text-base'
              })}
            >
              {t('auth.resetPassword.expiredAction')}
              <ButtonArrow />
            </Link>
          }
        />
      </>
    );
  }

  return (
    <>
      <Head title={t('auth.resetPassword.seo')} />
      <AuthScreen className="max-w-[420px] gap-6">
        <StatusHero icon={LockKeyhole} />
        <AuthHeading title={t('auth.resetPassword.title')} align="center" />
        <ResetPasswordForm
          token={token}
          onDone={(hint) => {
            setEmailHint(hint);
            finish('done');
          }}
          onLinkExpired={() => finish('expired')}
        />
      </AuthScreen>
    </>
  );
}
