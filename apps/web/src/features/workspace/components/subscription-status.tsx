/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useTranslation } from 'react-i18next';
import { cn } from '@shared/components/ui';
import {
  STATUS_TONES,
  type StatusTone,
  type SubscriptionPhase
} from '../helpers/subscription.helper';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const TONE_CLASS: Record<StatusTone, string> = {
  trial: 'text-primary bg-[color-mix(in_srgb,var(--primary)_11%,var(--card))]',
  ok: 'text-success bg-[color-mix(in_srgb,var(--success)_12%,var(--card))]',
  warn: 'text-warning bg-[color-mix(in_srgb,var(--warning)_14%,var(--card))]',
  bad: 'text-destructive bg-[color-mix(in_srgb,var(--destructive)_11%,var(--card))]'
};

/** Subscription status pill: a dot and a label, the colour is never the only signal. */
export function SubscriptionStatus({
  phase,
  className
}: {
  phase: SubscriptionPhase;
  className?: string;
}) {
  const { t } = useTranslation();
  return (
    <span
      className={cn(
        'inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold whitespace-nowrap',
        TONE_CLASS[STATUS_TONES[phase]],
        className
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {t(`workspace.status.${phase}`)}
    </span>
  );
}
