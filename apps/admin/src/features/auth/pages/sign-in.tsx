/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useRef, useState } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import type { PlatformSignInChallenge } from '@nexus/shared';
import { Head } from '@shared/components/seo';
import { safeRedirectPath } from '@shared/constants/routes';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { signIn, type SignInInput } from '../api/sign-in';
import { CodeForm } from '../components/code-form';
import { CredentialsForm } from '../components/credentials-form';
import { PlatformAuthCard } from '../components/platform-auth-card';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_guest/sign-in/');

type CodeStep = { email: string; challenge: PlatformSignInChallenge };

export default function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { redirect, reason } = route.useSearch();
  const [codeStep, setCodeStep] = useState<CodeStep | null>(null);
  const [lastEmail, setLastEmail] = useState('');
  // Kept in memory for the length of the flow only, to send a new code without retyping.
  const credentials = useRef<SignInInput | null>(null);

  const backToCredentials = () => {
    credentials.current = null;
    setLastEmail(codeStep?.email ?? '');
    setCodeStep(null);
  };

  const resend = async () => {
    if (!credentials.current) return backToCredentials();
    try {
      const challenge = await signIn(credentials.current);
      setCodeStep((step) => step && { ...step, challenge });
    } catch (error) {
      handleApiError(error);
      throw error;
    }
  };

  return (
    <>
      <Head title={t('auth.seo')} />
      <PlatformAuthCard>
        {codeStep ? (
          <CodeForm
            email={codeStep.email}
            challenge={codeStep.challenge}
            onResend={resend}
            onBack={backToCredentials}
            onSignedIn={(signed) => {
              credentials.current = null;
              showSuccessNotification(
                t('auth.welcome', { name: signed.admin.name })
              );
              void navigate({
                href: safeRedirectPath(redirect),
                replace: true
              });
            }}
          />
        ) : (
          <>
            <header className="grid gap-2">
              <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-white">
                {t('auth.title')}
              </h1>
              <p className="text-[13.5px] leading-relaxed text-[#93a7a2]">
                {t('auth.subtitle')}
              </p>
            </header>
            {reason === 'expired' && (
              <p
                role="status"
                className="rounded-xl border border-[#2dd4bf]/20 bg-[#2dd4bf]/[0.07] px-3 py-2.5 text-[13px] text-[#dbe7e4]"
              >
                {t('auth.sessionExpired')}
              </p>
            )}
            <CredentialsForm
              defaultEmail={lastEmail}
              onChallenge={(challenge, input) => {
                credentials.current = input;
                setCodeStep({ email: input.email, challenge });
              }}
            />
          </>
        )}
      </PlatformAuthCard>
    </>
  );
}
