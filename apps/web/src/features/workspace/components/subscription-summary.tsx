/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { WorkspaceSubscription } from '@nexus/shared';
import { cn } from '@shared/components/ui';
import { useSubscriptionText } from '../hooks/use-subscription-text';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

/** The tinted box of the template (`.ws-plan`): status in words, and the trial's end. */
export function SubscriptionSummary({
  subscription,
  className
}: {
  subscription: WorkspaceSubscription;
  className?: string;
}) {
  const { headline, detail, countdown } = useSubscriptionText(subscription);

  return (
    <div
      className={cn(
        'grid gap-[3px] rounded-[14px] border border-[color-mix(in_srgb,var(--primary)_14%,transparent)] bg-[linear-gradient(135deg,color-mix(in_srgb,var(--primary)_9%,var(--card)),color-mix(in_srgb,#2dd4bf_7%,var(--card)))] p-4',
        className
      )}
    >
      <b className="text-[15px] font-semibold">{headline}</b>
      <span className="text-[13px] text-foreground/80">{detail}</span>
      {countdown && (
        <small className="mt-1 text-[12px] text-muted-foreground">
          {countdown}
        </small>
      )}
    </div>
  );
}
