/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type ReactNode } from 'react';
import { Clock, Mail, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { LANGUAGES, currentLanguage } from '@i18n/index';
import { AuthHeading } from './auth-heading';
import { AuthScreen } from './auth-screen';
import { MailShortcuts } from './mail-shortcuts';
import { ResendButton } from './resend-button';
import { StatusHero } from './status-hero';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type LinkSentPanelProps = {
  title: string;
  subtitle: ReactNode;
  email: string;
  /** Link lifetime: drives "Valid until HH:MM · 30 minutes". */
  validity: { minutes: number } | { hours: number };
  onResend: () => Promise<unknown>;
  /** Shown after the resend button ("Back to sign in", "Use another address"). */
  secondaryAction: ReactNode;
};

const lifetimeMs = (validity: LinkSentPanelProps['validity']) =>
  'minutes' in validity
    ? validity.minutes * 60_000
    : validity.hours * 3_600_000;

/** "Check your inbox" screen shared by sign-up and password reset. */
export function LinkSentPanel({
  title,
  subtitle,
  email,
  validity,
  onResend,
  secondaryAction
}: LinkSentPanelProps) {
  const { t } = useTranslation();
  const [sentAt, setSentAt] = useState(() => Date.now());

  const expiresAt = new Intl.DateTimeFormat(
    LANGUAGES[currentLanguage()].locale,
    {
      hour: '2-digit',
      minute: '2-digit'
    }
  ).format(sentAt + lifetimeMs(validity));
  const duration =
    'minutes' in validity
      ? t('auth.mail.validForMinutes', { minutes: validity.minutes })
      : t('auth.mail.validForHours', { hours: validity.hours });

  return (
    <AuthScreen width="wide" align="center">
      <StatusHero icon={Mail} />
      <AuthHeading title={title} subtitle={subtitle} align="center" />

      <dl className="grid grid-cols-1 gap-3 rounded-[20px] bg-muted/70 px-1 py-3.5 text-start sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:gap-0">
        <div className="flex min-w-0 items-center gap-3 px-3.5">
          <Mail aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <div className="grid min-w-0 gap-px">
            <dt className="text-[12.5px] text-muted-foreground">
              {t('auth.mail.sentTo')}
            </dt>
            <dd className="truncate text-sm font-semibold" title={email}>
              {email}
            </dd>
          </div>
        </div>
        <div className="flex min-w-0 items-center gap-3 border-t px-3.5 pt-3 sm:border-t-0 sm:border-s sm:pt-0">
          <Clock
            aria-hidden
            className="size-5 shrink-0 text-muted-foreground"
          />
          <div className="grid min-w-0 gap-px">
            <dt className="text-[12.5px] text-muted-foreground">
              {t('auth.mail.validUntil')}
            </dt>
            <dd className="truncate text-sm font-semibold tabular-nums">
              {expiresAt}{' '}
              <small className="text-sm font-normal text-muted-foreground">
                · {duration}
              </small>
            </dd>
          </div>
        </div>
      </dl>

      <MailShortcuts />

      <p className="flex items-center justify-center gap-2.5 text-[13.5px] text-muted-foreground">
        <ShieldCheck aria-hidden className="size-5 shrink-0 text-primary" />
        <span>{t('auth.mail.securityNote')}</span>
      </p>

      <p className="-mt-2 text-[13px] text-muted-foreground">
        {t('auth.mail.nothingReceived')}{' '}
        <ResendButton
          onResend={onResend}
          onResent={() => setSentAt(Date.now())}
        />
        <span aria-hidden className="mx-2 opacity-60">
          ·
        </span>
        {secondaryAction}
      </p>
    </AuthScreen>
  );
}
