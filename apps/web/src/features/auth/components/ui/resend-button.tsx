/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { RESEND_COOLDOWN_SECONDS } from '../../constants';
import { useCooldown } from '../../hooks/use-cooldown';
import { textLinkClass } from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type ResendButtonProps = {
  onResend: () => Promise<unknown>;
  /** Called after a successful resend (e.g. to refresh the validity time). */
  onResent?: () => void;
  /** Label when the action is available (defaults to "resend the link"). */
  label?: string;
  /** Start cooling down right away: true when an email was just sent. */
  coolDownOnMount?: boolean;
};

/**
 * "resend the link", then "resend in 30 s". The cooldown keeps people from flooding their own
 * inbox, and protects the per-recipient quota of the API.
 */
export function ResendButton({
  onResend,
  onResent,
  label,
  coolDownOnMount = true
}: ResendButtonProps) {
  const { t } = useTranslation();
  const cooldown = useCooldown(RESEND_COOLDOWN_SECONDS, {
    autoStart: coolDownOnMount
  });
  const [pending, setPending] = useState(false);

  const resend = async () => {
    setPending(true);
    try {
      await onResend();
      showSuccessNotification(t('auth.mail.resent'));
      onResent?.();
      cooldown.start();
    } catch (error) {
      handleApiError(error);
    } finally {
      setPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={resend}
      disabled={cooldown.isActive || pending}
      aria-busy={pending || undefined}
      className={textLinkClass('tabular-nums')}
    >
      {cooldown.isActive
        ? t('auth.mail.resendIn', { seconds: cooldown.remaining })
        : (label ?? t('auth.mail.resend'))}
    </button>
  );
}
