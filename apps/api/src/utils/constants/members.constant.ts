/* -------------------------------------------------------------------------- */
/*                              Members constants                             */
/* -------------------------------------------------------------------------- */

/**
 * Invitations a workspace may send per rolling 24 hours: invitation emails go out under our domain,
 * so a workspace must not be usable as a spam relay. Trials get a lower ceiling.
 */
export const INVITATION_DAILY_LIMIT = { TRIAL: 20, ACTIVE: 200 } as const;
