/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect } from 'react';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { SUCCESS_REDIRECT_SECONDS } from '../../constants';
import { useCooldown } from '../../hooks/use-cooldown';
import { AuthButton } from '../ui/auth-button';
import { AuthHeading } from '../ui/auth-heading';
import { AuthScreen } from '../ui/auth-screen';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type EmailVerifiedProps = {
  firstName: string;
  onContinue: () => void;
};

/** Workspace created: a short pause to read it, then into the app (or right away on click). */
export function EmailVerified({ firstName, onContinue }: EmailVerifiedProps) {
  const { t } = useTranslation();
  const countdown = useCooldown(SUCCESS_REDIRECT_SECONDS, { autoStart: true });

  useEffect(() => {
    if (countdown.remaining === 0) onContinue();
  }, [countdown.remaining, onContinue]);

  return (
    <AuthScreen>
      <AuthHeading
        icon={Check}
        tone="success"
        title={t('auth.verifyEmail.successTitle')}
        subtitle={t('auth.verifyEmail.successSubtitle', { name: firstName })}
      />
      <div
        aria-hidden
        className="h-[3px] overflow-hidden rounded-full bg-border"
      >
        <i
          className="auth-progress block h-full bg-primary"
          style={{
            ['--auth-progress-duration' as string]: `${SUCCESS_REDIRECT_SECONDS}s`
          }}
        />
      </div>
      <p
        aria-live="polite"
        className="-mt-3 text-[13px] text-muted-foreground tabular-nums"
      >
        {t('auth.verifyEmail.redirecting', { seconds: countdown.remaining })}
      </p>
      <AuthButton type="button" onClick={onContinue}>
        {t('auth.verifyEmail.goToWorkspace')}
      </AuthButton>
    </AuthScreen>
  );
}
