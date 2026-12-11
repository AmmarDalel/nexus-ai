/* -------------------------------------------------------------------------- */
/*                               Mail constants                               */
/* -------------------------------------------------------------------------- */

/**
 * Emails that anyone can trigger toward any address (public forms, invitations) are capped per
 * recipient: rotating IPs must not allow flooding a mailbox or burning our sending reputation.
 */
export const MAIL_RECIPIENT_QUOTA = { limit: 5, windowSeconds: 60 * 60 } as const;
