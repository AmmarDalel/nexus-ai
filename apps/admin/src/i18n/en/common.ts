/* -------------------------------------------------------------------------- */
/*                              Translations EN                               */
/* -------------------------------------------------------------------------- */

// Error messages (errors.*) map the codes of the @nexus/shared catalog.

import type { Translations } from '../fr/common';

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
    retry: 'Retry'
  },
  nav: {
    main: 'Platform',
    home: 'Home',
    collapse: 'Collapse menu',
    expand: 'Expand menu',
    platformAdmin: 'Platform Admin'
  },
  home: {
    title: 'Home',
    description: 'Nexus AI administration console.',
    emptyTitle: 'The foundation is ready',
    emptyDescription:
      'Console modules (workspaces, AI providers, audit…) will be added here.'
  },
  errors: {
    errorTitle: 'Error',
    successTitle: 'Success',
    unknown: 'Unknown error',
    network: 'Cannot reach the server. Check your connection.',
    nest: {
      notFound: 'Route not found',
      validation: 'Validation error',
      unexpectedError: 'An unexpected error occurred. Please try again later',
      tooManyRequests: 'Too many requests, please slow down'
    },
    storage: {
      storageUnavailable: 'Storage is temporarily unavailable',
      storageObjectNotFound: 'File not found'
    }
  }
};
