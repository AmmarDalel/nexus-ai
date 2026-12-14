/* -------------------------------------------------------------------------- */
/*                           Translations EN · Auth                           */
/* -------------------------------------------------------------------------- */

import type { AUTH_FR } from '../fr/auth';

export const AUTH_EN: typeof AUTH_FR = {
  seo: 'Sign in',
  tag: 'Internal console',
  title: 'Restricted to the Nexus AI team',
  subtitle:
    'This console runs the platform and every customer workspace. Workspace users, Owners and Admins included, cannot sign in here.',
  email: 'Work email',
  emailPlaceholder: 'firstname@nexus-ai.app',
  password: 'Password',
  passwordPlaceholder: 'Your password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  continue: 'Continue',
  codeTitle: 'Check your email',
  codeSubtitle:
    'Enter the 6-digit code sent to <b>{{email}}</b>. It expires in {{minutes}} minutes.',
  codeLabel: 'Verification code',
  digit: 'Digit {{index}} of {{count}}',
  verify: 'Sign in',
  resend: 'Resend the code',
  resendIn: 'Resend in {{seconds}} s',
  resent: 'A new code has just been sent.',
  otherAccount: 'Use another account',
  secure: 'Encrypted connection',
  audited: 'Every action is logged',
  sessionExpired: 'Your session has expired. Please sign in again.',
  welcome: 'Welcome {{name}}.',
  signedOut: 'You are signed out.',
  validation: {
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address.',
    passwordRequired: 'Enter your password.',
    passwordTooLong: 'The password must not exceed 128 characters.',
    codeIncomplete: 'Enter the 6 digits of the code.'
  }
};
