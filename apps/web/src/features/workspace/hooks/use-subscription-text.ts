/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useTranslation } from 'react-i18next';
import type { WorkspaceSubscription } from '@nexus/shared';
import { formatLongDate } from '@shared/helpers/format.helper';
import {
  subscriptionView,
  type SubscriptionPhase
} from '../helpers/subscription.helper';

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

export type SubscriptionText = {
  phase: SubscriptionPhase;
  /** "Free trial", "Trial ended"… */
  headline: string;
  /** When the trial ends or ended; otherwise what the status means. */
  detail: string;
  /** Countdown of a running trial, otherwise null. */
  countdown: string | null;
};

/** Wording of the subscription, shared by the workspace card and the plan page. */
export function useSubscriptionText(
  subscription: WorkspaceSubscription
): SubscriptionText {
  const { t } = useTranslation();
  const { phase, daysLeft } = subscriptionView(subscription);
  const date = subscription.trialEndsAt
    ? formatLongDate(subscription.trialEndsAt)
    : null;

  const detail =
    date && phase === 'TRIAL'
      ? t('workspace.subscription.trialEnds', { date })
      : date && phase === 'TRIAL_ENDED'
        ? t('workspace.subscription.trialEnded', { date })
        : t(`workspace.subscription.detail.${phase}`);

  const countdown =
    daysLeft === null
      ? null
      : daysLeft === 1
        ? t('workspace.subscription.lastDay')
        : t('workspace.subscription.daysLeft', { count: daysLeft });

  return {
    phase,
    headline: t(`workspace.subscription.headline.${phase}`),
    detail,
    countdown
  };
}
