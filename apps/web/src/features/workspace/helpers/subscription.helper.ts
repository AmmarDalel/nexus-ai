/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { WorkspaceStatus, WorkspaceSubscription } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                   Helper                                   */
/* -------------------------------------------------------------------------- */

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * What the screens show. The stored status, except for a trial whose end date has passed:
 * nothing moves a workspace out of TRIAL yet, so the date is the only reliable signal.
 */
export type SubscriptionPhase = WorkspaceStatus | 'TRIAL_ENDED';

export type SubscriptionView = {
  phase: SubscriptionPhase;
  /** Whole days left in a running trial (1 = its last 24 hours), otherwise null. */
  daysLeft: number | null;
};

export function subscriptionView(
  subscription: WorkspaceSubscription,
  now = Date.now()
): SubscriptionView {
  const { status, trialEndsAt } = subscription;
  if (status !== 'TRIAL' || !trialEndsAt)
    return { phase: status, daysLeft: null };

  const msLeft = new Date(trialEndsAt).getTime() - now;
  return msLeft > 0
    ? { phase: 'TRIAL', daysLeft: Math.ceil(msLeft / DAY_MS) }
    : { phase: 'TRIAL_ENDED', daysLeft: null };
}

export type StatusTone = 'trial' | 'ok' | 'warn' | 'bad';

/** Colour family of each phase; the label always goes with it. */
export const STATUS_TONES: Record<SubscriptionPhase, StatusTone> = {
  TRIAL: 'trial',
  TRIAL_ENDED: 'warn',
  ACTIVE: 'ok',
  SUSPENDED: 'warn',
  DEACTIVATED: 'bad'
};
