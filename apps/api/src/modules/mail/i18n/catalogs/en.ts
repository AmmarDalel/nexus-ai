/* -------------------------------------------------------------------------- */
/*                           Email catalog · English                          */
/* -------------------------------------------------------------------------- */

import type { MailCatalog } from './fr';

export const en = {
  common: {
    signature: { greeting: 'See you soon,', team: 'The Nexus AI team' },
    reason: {
      account: 'You are receiving this email because a Nexus AI account is linked to this address.',
      signUp:
        'You are receiving this email because this address was used to create a Nexus AI workspace.',
      invitation:
        'You are receiving this email because a member of a Nexus AI workspace invited you.',
      platform: 'You are receiving this email because you are a member of the Nexus AI team.',
    },
    details: { date: 'Date', device: 'Device', ip: 'IP address' },
    footer: { help: 'Help center', privacy: 'Privacy', security: 'Security' },
    fallbackLink: 'Button not working? Copy this link into your browser:',
  },

  verifyEmail: {
    subject: 'Confirm your email address',
    preheader:
      'One click to activate your {workspace} workspace. The link is valid for {hours, plural, one {# hour} other {# hours}}.',
    title: 'Verify your email address',
    intro:
      'Hello {name},\nWelcome to Nexus AI! Confirm your address to activate the **{workspace}** workspace.',
    cta: 'Confirm my address',
    validity:
      'This link expires in **{hours, plural, one {# hour} other {# hours}}** and works only once. Do not forward it to anyone.',
    ignore: 'Did not create an account? Simply ignore this email: no workspace will be created.',
  },

  accountExists: {
    subject: 'You already have a Nexus AI account',
    preheader: 'This address already has an account: simply sign in.',
    badge: 'Account security',
    title: 'You already have an account',
    intro:
      'Hello {name},\nSomeone, maybe you, tried to create a Nexus AI workspace with this address. Your account already exists: simply sign in.',
    cta: 'Sign in',
    forgot: 'Forgot your password? [Choose a new one]({resetUrl}).',
    notYou:
      'Was it not you? No action is needed: no account was created and your password stays unchanged.',
  },

  resetPassword: {
    subject: 'Reset your password',
    preheader:
      'You asked to change your password. The link is valid for {minutes, plural, one {# minute} other {# minutes}}.',
    title: 'Choose a new password',
    intro:
      'Hello {name},\nWe received a request to reset the password of your Nexus AI account. Click below to choose a new one.',
    cta: 'Reset my password',
    validity:
      'This link expires in **{minutes, plural, one {# minute} other {# minutes}}** and works only once. If you did not make this request, ignore this email: your current password stays unchanged.',
  },

  passwordChanged: {
    subject: 'Your password was changed',
    preheader: 'The password of your account was just changed.',
    badge: 'Security alert',
    title: 'Your password was changed',
    intro:
      'Hello {name},\nThe password of your Nexus AI account was just changed. For your security, your other sessions have been signed out.',
    signedOut: 'Sessions signed out',
    expected: 'If you made this change, no action is needed.',
    notYou:
      '**Was it not you?** Choose a new password right away: every open session will be closed.',
    cta: 'Secure my account',
  },

  invitation: {
    subject: '{inviter} invited you to join {workspace}',
    preheader: 'Join the {workspace} team on Nexus AI as {role}.',
    title: 'You are invited to join {workspace}',
    members: '{count, plural, one {# member} other {# members}} · {sector}',
    intro: '**{inviter}** invited you to join their team on Nexus AI with the **{role}** role.',
    cta: 'Accept the invitation',
    reserved: 'This invitation is reserved for **{email}** and expires on **{date}**.',
    ignore: 'Do not know this workspace? Simply ignore this email.',
  },

  platformSignInCode: {
    subject: 'Your Nexus AI console sign-in code',
    preheader:
      'Enter this code to finish signing in. It expires in {minutes, plural, one {# minute} other {# minutes}}.',
    badge: 'Internal console',
    title: 'Your sign-in code',
    intro: 'Hello {name},\nEnter this code to finish signing in to the Nexus AI console.',
    validity:
      'This code expires in **{minutes, plural, one {# minute} other {# minutes}}**. Do not share it with anyone: the Nexus AI team will never ask for it.',
    notYou:
      '**Was it not you?** Someone knows your password: change it right away and alert the security team.',
  },
} satisfies MailCatalog;
