/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef, useState } from 'react';
import { MailCheck } from 'lucide-react';
import { Trans, useTranslation } from 'react-i18next';
import type { PlatformSignInChallenge, SignedInPlatform } from '@nexus/shared';
import { getApiErrorMessage } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useVerifyCodeMutation } from '../api/verify-code';
import { CODE_LENGTH, RESEND_COOLDOWN_SECONDS } from '../constants';
import { useCooldown } from '../hooks/use-cooldown';
import { OtpInput, type OtpInputHandle } from './otp-input';
import { errorTextClass, ghostButtonClass } from './styles';
import { SubmitButton } from './submit-button';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type CodeFormProps = {
  email: string;
  challenge: PlatformSignInChallenge;
  /** Requests a fresh code (and challenge) with the same credentials. */
  onResend: () => Promise<void>;
  onBack: () => void;
  onSignedIn: (signed: SignedInPlatform) => void;
};

/** Step 2: the 6-digit code sent by email; submitted as soon as the last digit is typed. */
export function CodeForm({
  email,
  challenge,
  onResend,
  onBack,
  onSignedIn
}: CodeFormProps) {
  const { t } = useTranslation();
  const [code, setCode] = useState('');
  const [incomplete, setIncomplete] = useState(false);
  const [resending, setResending] = useState(false);
  const otp = useRef<OtpInputHandle>(null);
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, { autoStart: true });

  const verify = useVerifyCodeMutation({
    mutationConfig: {
      onSuccess: onSignedIn,
      // Wrong or expired code: start over on an empty field.
      onError: () => {
        setCode('');
        window.requestAnimationFrame(() => otp.current?.focus());
      }
    }
  });

  useEffect(() => otp.current?.focus(), []);

  const submit = (value: string) => {
    if (value.length < CODE_LENGTH) {
      setIncomplete(true);
      otp.current?.focus();
      return;
    }
    verify.mutate({ challengeId: challenge.challengeId, code: value });
  };

  const resend = async () => {
    setResending(true);
    try {
      await onResend();
      verify.reset();
      setCode('');
      showSuccessNotification(t('auth.resent'));
      cooldown.start();
      otp.current?.focus();
    } catch {
      // The parent shows the error.
    } finally {
      setResending(false);
    }
  };

  const error = incomplete
    ? t('auth.validation.codeIncomplete')
    : verify.isError
      ? getApiErrorMessage(verify.error)
      : null;

  return (
    <>
      <div
        aria-hidden
        className="relative grid size-[76px] place-items-center justify-self-center rounded-[22px] border border-[#2a3f3a] bg-[#13221f] text-[#2dd4bf]"
      >
        <span className="absolute -inset-2 rounded-[28px] border-2 border-[#2dd4bf]/50 motion-safe:animate-[pf-pulse_1.6s_ease-out_infinite]" />
        <MailCheck className="size-[30px]" />
      </div>

      <header className="grid gap-2 text-center">
        <h1 className="text-[22px] font-semibold tracking-[-0.02em] text-white">
          {t('auth.codeTitle')}
        </h1>
        <p
          id="pf-code-hint"
          className="text-[13.5px] leading-relaxed text-[#93a7a2]"
        >
          <Trans
            i18nKey="auth.codeSubtitle"
            values={{ email, minutes: Math.round(challenge.expiresIn / 60) }}
            components={{
              b: <b className="font-semibold text-white wrap-anywhere" />
            }}
          />
        </p>
      </header>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(code);
        }}
        noValidate
        className="grid gap-3"
      >
        <OtpInput
          ref={otp}
          length={CODE_LENGTH}
          value={code}
          onChange={(value) => {
            setCode(value);
            setIncomplete(false);
          }}
          onComplete={submit}
          invalid={!!error}
          disabled={verify.isPending || verify.isSuccess}
          describedBy={error ? 'pf-code-error' : 'pf-code-hint'}
        />
        {error && (
          <p id="pf-code-error" role="alert" className={errorTextClass}>
            {error}
          </p>
        )}
        <SubmitButton loading={verify.isPending || verify.isSuccess}>
          {t('auth.verify')}
        </SubmitButton>
      </form>

      <div className="-mt-1.5 flex flex-wrap items-center justify-center gap-x-4">
        <button
          type="button"
          onClick={resend}
          disabled={cooldown.isActive || resending}
          className={`${ghostButtonClass} tabular-nums`}
        >
          {cooldown.isActive
            ? t('auth.resendIn', { seconds: cooldown.remaining })
            : t('auth.resend')}
        </button>
        <button type="button" onClick={onBack} className={ghostButtonClass}>
          {t('auth.otherAccount')}
        </button>
      </div>
    </>
  );
}
