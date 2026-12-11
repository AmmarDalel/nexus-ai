/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Head } from '@shared/components/seo';
import type { SignUpInput } from '../api/sign-up';
import { useResendVerificationMutation } from '../api/verify-email';
import { SignUpForm } from '../components/sign-up/sign-up-form';
import { LinkSentPanel } from '../components/ui/link-sent-panel';
import { SIGN_UP_LINK_TTL_HOURS } from '../constants';
import { textLinkClass } from '../components/ui/styles';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

/** Values kept when the user goes back to change the address (never the password). */
type Draft = Omit<SignUpInput, 'password'>;

export default function SignUpPage() {
  const { t } = useTranslation();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>();
  const resend = useResendVerificationMutation();

  if (sentTo) {
    return (
      <>
        <Head title={t('auth.signUp.checkEmail.seo')} />
        <LinkSentPanel
          title={t('auth.signUp.checkEmail.title')}
          subtitle={t('auth.signUp.checkEmail.subtitle', {
            hours: SIGN_UP_LINK_TTL_HOURS
          })}
          email={sentTo}
          validity={{ hours: SIGN_UP_LINK_TTL_HOURS }}
          onResend={() => resend.mutateAsync({ email: sentTo })}
          secondaryAction={
            <button
              type="button"
              onClick={() => setSentTo(null)}
              className={textLinkClass()}
            >
              {t('auth.signUp.checkEmail.otherAddress')}
            </button>
          }
        />
      </>
    );
  }

  return (
    <>
      <Head title={t('auth.signUp.seo')} />
      <SignUpForm
        defaultValues={draft}
        onSuccess={(result, input) => {
          setDraft({
            name: input.name,
            email: input.email,
            workspaceName: input.workspaceName,
            teamSize: input.teamSize,
            sector: input.sector
          });
          setSentTo(result.email);
        }}
      />
    </>
  );
}
