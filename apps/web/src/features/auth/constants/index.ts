/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { AUTH_LINK_TTL } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                  Constants                                 */
/* -------------------------------------------------------------------------- */

/** Wait before the user may ask for the same email again (the API also rate-limits). */
export const RESEND_COOLDOWN_SECONDS = 30;

/** Pause on a success screen before entering the workspace. */
export const SUCCESS_REDIRECT_SECONDS = 4;

export const SIGN_UP_LINK_TTL_HOURS = AUTH_LINK_TTL.signUpHours;
export const RESET_LINK_TTL_MINUTES = AUTH_LINK_TTL.passwordResetMinutes;

/** Webmail shortcuts shown after an email is sent. */
export const MAIL_PROVIDERS = [
  {
    id: 'gmail',
    href: 'https://mail.google.com/',
    label: 'auth.mail.openGmail'
  },
  {
    id: 'outlook',
    href: 'https://outlook.live.com/mail/',
    label: 'auth.mail.openOutlook'
  }
] as const;

/** One-time tokens carried by email links (same bounds as the API). */
export const LINK_TOKEN_LENGTH = { min: 20, max: 128 } as const;
