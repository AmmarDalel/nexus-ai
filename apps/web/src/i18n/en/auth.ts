/* -------------------------------------------------------------------------- */
/*                           Translations EN · Auth                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS, SECTOR_LABELS } from '@nexus/shared';

import type { AUTH_FR } from '../fr/auth';

export const AUTH_EN: typeof AUTH_FR = {
  layout: {
    home: 'Nexus AI, back to sign in',
    privacy: 'Privacy',
    terms: 'Terms',
    help: 'Help',
    legalNav: 'Legal links',
    backToSignIn: 'Back to sign in'
  },
  fields: {
    email: 'Work email',
    emailPlaceholder: 'name@company.com',
    password: 'Password',
    passwordPlaceholder: 'Your password',
    newPasswordPlaceholder: 'At least 8 characters',
    newPassword: 'New password',
    confirmPassword: 'Confirm password',
    name: 'Full name',
    namePlaceholder: 'Jane Cooper',
    companyName: 'Company name',
    companyPlaceholder: 'Lumen Academy',
    teamSize: 'Team size',
    sector: 'Industry',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    lockedEmail: 'Address set by the invitation'
  },
  validation: {
    emailRequired: 'Enter your email address.',
    emailInvalid: 'Enter a valid email address, for example name@company.com.',
    passwordRequired: 'Enter your password.',
    passwordTooLong: 'The password must not exceed 128 characters.',
    passwordWeak: 'The password does not meet all the rules yet.',
    passwordMismatch: 'The two entries do not match.',
    nameRequired: 'Enter your full name.',
    nameLength: 'The name must be between 2 and 100 characters.',
    companyRequired: 'Enter your company name.',
    companyLength: 'The name must be between 2 and 80 characters.',
    unsafeName:
      'The name cannot contain a link, an email address or < > characters.',
    choiceRequired: 'Choose an option.'
  },
  password: {
    strengthLabel: 'Password strength',
    strength: {
      1: 'Weak',
      2: 'Fair',
      3: 'Good',
      4: 'Strong'
    },
    rulesLabel: 'Password rules',
    ruleMet: '(met)',
    ruleUnmet: '(not met)',
    rules: {
      length: 'At least 8 characters',
      uppercase: 'One uppercase letter',
      digit: 'One number',
      symbol: 'One special character',
      match: 'Both entries match'
    }
  },
  teamSizes: {
    SIZE_1_10: '1 to 10',
    SIZE_11_50: '11 to 50',
    SIZE_51_200: '51 to 200',
    SIZE_201_PLUS: 'More than 200'
  },
  sectors: SECTOR_LABELS.en,
  roles: ROLE_LABELS.en,
  mail: {
    openGmail: 'Open Gmail',
    openOutlook: 'Open Outlook',
    resend: 'resend the link',
    resendIn: 'resend in {{seconds}} s',
    resent: 'A new link has just been sent.',
    nothingReceived: 'Nothing received?',
    checkSpam: 'Remember to check your spam folder.',
    sentTo: 'Sent to',
    validUntil: 'Valid until',
    validForMinutes: '{{minutes}} minutes',
    validForHours: '{{hours}} hours',
    securityNote:
      'For your security, this link is only valid for a limited time and works only once.'
  },
  signIn: {
    seo: 'Sign in',
    title: 'Welcome back',
    subtitle: 'Sign in to your Nexus AI workspace.',
    forgot: 'Forgot password?',
    submit: 'Sign in',
    noAccount: 'No account yet?',
    createWorkspace: 'Create a workspace',
    sessionExpired: 'Your session has expired. Please sign in again.',
    notVerified:
      'Your email address is not confirmed yet. Open the link we emailed you to activate your workspace.',
    resendVerification: 'Resend the confirmation email',
    verificationResent:
      'If a sign-up is pending for this address, a new link has just been sent.'
  },
  signUp: {
    seo: 'Create a workspace',
    title: 'Create your workspace',
    subtitle: '{{days}}-day free trial, no credit card required.',
    next: 'Continue',
    legal:
      'By creating a workspace, you agree to the Nexus AI <terms>Terms of Service</terms> and <privacy>Privacy Policy</privacy>.',
    hasAccount: 'Already have an account?',
    signIn: 'Sign in',
    company: {
      eyebrow: 'Last step',
      title: 'Tell us about your company',
      subtitle:
        'It becomes your workspace, isolated from other customers’ workspaces.',
      submit: 'Create my workspace',
      back: 'Edit my details'
    },
    checkEmail: {
      seo: 'Confirm your email',
      title: 'Confirm your email address',
      subtitle:
        'Open the link we just sent to activate your workspace. It is valid for {{hours}} hours.',
      otherAddress: 'Use another address'
    }
  },
  verifyEmail: {
    seo: 'Activating your workspace',
    pending: 'Activating your workspace…',
    pendingHint: 'We are checking your link, this only takes a moment.',
    successTitle: 'Your workspace is ready',
    successSubtitle: 'Welcome {{name}}, your email address is confirmed.',
    redirecting: 'Redirecting to your workspace in {{seconds}} s',
    goToWorkspace: 'Go to my workspace',
    expiredTitle: 'This link has expired',
    expiredSubtitle:
      'For your security, a confirmation link expires after {{hours}} hours and works only once.',
    expiredAction: 'Get a new link',
    resendTitle: 'Get a new link',
    resendSubtitle:
      'Enter the address you signed up with: we will send you a new confirmation link.',
    resendSubmit: 'Send the link',
    resendDone:
      'If a sign-up is pending for this address, a new link has just been sent.'
  },
  forgotPassword: {
    seo: 'Forgot password',
    title: 'Forgot your password?',
    subtitle:
      'Enter your account email. We will send you a link to choose a new one, valid for {{minutes}} minutes.',
    submit: 'Send the link',
    sentTitle: 'Check your inbox',
    sentSubtitle:
      'If an account exists for this address, you will receive a link to choose a new password.'
  },
  resetPassword: {
    seo: 'New password',
    title: 'Choose a new password',
    submit: 'Save the password',
    doneTitle: 'Password updated',
    doneSubtitle:
      'All your devices have been signed out. A confirmation email was sent to <b>{{email}}</b>.',
    doneNotYou: 'Was it not you?',
    doneSecure: 'Secure your account',
    expiredTitle: 'This link has expired',
    expiredSubtitle:
      'For your security, a reset link expires after {{minutes}} minutes and works only once.',
    expiredAction: 'Get a new link'
  },
  invitation: {
    seo: 'Invitation',
    loading: 'Loading the invitation…',
    invitedBy: '<b>{{name}}</b> invites you as {{role}}',
    invitedAs: 'You are invited as {{role}}',
    title: 'Join your team',
    subtitle:
      'Create your access to answer customers on every channel, with Nova by your side.',
    submit: 'Join {{workspace}}',
    legal:
      'By joining this workspace, you agree to the Nexus AI <terms>Terms of Service</terms> and <privacy>Privacy Policy</privacy>.',
    notYou: 'Not your address?',
    expiredTitle: 'This invitation is no longer valid',
    expiredSubtitle:
      'It has expired, was already used or was cancelled. Ask an administrator of your team to send you a new invitation.',
    registeredTitle: 'You already have an account',
    registeredSubtitle:
      'This address is already linked to a Nexus AI account. Sign in with it, or ask for an invitation on another address.'
  },
  welcome: 'Welcome to {{workspace}}!',
  signedOut: 'You are signed out.'
};
