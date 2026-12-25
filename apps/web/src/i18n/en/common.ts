/* -------------------------------------------------------------------------- */
/*                              Translations EN                               */
/* -------------------------------------------------------------------------- */

import type { Translations } from '../fr/common';
import { AUTH_EN } from './auth';
import { SEARCH_EN } from './search';
import { TEAM_EN } from './team';
import { WORKSPACE_EN } from './workspace';

export const TRANSLATIONS_EN: Translations = {
  app: {
    loading: 'Loading…',
    errorTitle: 'Something went wrong',
    errorDescription: 'The page could not be displayed. Reload to try again.',
    reload: 'Reload',
    notFoundTitle: 'Page not found',
    notFoundDescription: 'This page does not exist or has moved.',
    backHome: 'Back to home'
  },
  common: {
    save: 'Save',
    saved: 'Changes saved',
    cancel: 'Cancel',
    delete: 'Delete',
    create: 'Create',
    edit: 'Edit',
    search: 'Search…',
    all: 'All',
    actions: 'Actions',
    status: 'Status',
    name: 'Name',
    email: 'Email',
    createdAt: 'Created',
    never: 'Never',
    none: 'None',
    confirmDelete: 'Confirm deletion?',
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {{page}} of {{total}}',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    required: 'Required field',
    invalidEmail: 'Invalid email address',
    copy: 'Copy',
    copied: 'Copied',
    enabled: 'Enabled',
    disabled: 'Disabled',
    retry: 'Retry',
    close: 'Close'
  },
  nav: {
    main: 'General',
    home: 'Home',
    workspace: 'Workspace',
    team: 'Team and access',
    label: 'Main navigation',
    collapse: 'Collapse menu',
    expand: 'Expand menu',
    account: 'My account',
    accountMenu: 'Account menu, {{name}}',
    signOut: 'Sign out'
  },
  signOutDialog: {
    title: 'Do you really want to sign out?',
    description:
      'You are about to leave the <b>{{workspace}}</b> workspace. Your data stays saved: you will find it at your next sign-in.',
    cancel: 'No, stay signed in',
    confirm: 'Yes, sign me out',
    pending: 'Signing out…'
  },
  home: {
    title: 'Home',
    description: 'Your Nexus AI workspace.',
    emptyTitle: 'The foundation is ready',
    emptyDescription:
      'Modules (Inbox, contacts, AI assistant…) will be added here, each in features/<domain>.'
  },
  auth: AUTH_EN,
  search: SEARCH_EN,
  team: TEAM_EN,
  workspace: WORKSPACE_EN,
  errors: {
    errorTitle: 'Error',
    successTitle: 'Success',
    unknown: 'Unknown error',
    network: 'Cannot reach the server. Check your connection.',
    nest: {
      notFound: 'Route not found',
      unauthorized: 'Sign in to continue',
      accessDenied: 'You are not allowed to perform this action',
      validation: 'Some information is invalid',
      unexpectedError: 'An unexpected error occurred. Try again in a moment',
      tooManyRequests: 'Too many attempts, please wait a moment',
      conflict: 'This action conflicts with existing data',
      resourceNotFound: 'Item not found'
    },
    auth: {
      invalidCredentials: 'Incorrect email or password',
      sessionExpired: 'Your session has expired. Please sign in again',
      emailNotVerified: 'Your email address is not confirmed yet',
      accountSuspended: 'Your access to this workspace is suspended',
      workspaceSuspended: 'This workspace is suspended',
      invalidOrExpiredLink: 'This link is invalid or has expired',
      invalidOrExpiredCode: 'This code is invalid or has expired',
      tooManyAttempts: 'Too many failed attempts. Try again in a few minutes',
      wrongCurrentPassword: 'The current password is incorrect',
      samePassword: 'The new password must be different from the current one',
      weakPassword: 'The password does not meet the security rules',
      invalidOrigin: 'Request refused for security reasons'
    },
    member: {
      memberNotFound: 'Member not found',
      roleNotManageable: 'You cannot manage a member with this role',
      cannotManageSelf: 'You cannot change your own access',
      emailAlreadyMember: 'This person is already a member of the workspace',
      invitationNotFound: 'Invitation not found',
      emailAlreadyRegistered:
        'This address is already used by a Nexus AI account',
      invitationLimitReached:
        'Daily invitation limit reached. Try again tomorrow'
    },
    workspace: {
      workspaceNotFound: 'Workspace not found',
      logoRequired: 'Choose an image for the logo',
      logoUnsupported: 'The logo must be a PNG, JPEG or WebP image',
      logoTooLarge: 'The logo must not exceed 2 MB',
      logoTooSmall: 'The logo must be at least 128 × 128 pixels'
    },
    storage: {
      storageUnavailable: 'Storage is temporarily unavailable',
      storageObjectNotFound: 'File not found'
    }
  }
};
