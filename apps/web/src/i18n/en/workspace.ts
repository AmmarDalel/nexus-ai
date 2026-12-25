/* -------------------------------------------------------------------------- */
/*                        Translations EN · Workspace                         */
/* -------------------------------------------------------------------------- */

import type { WORKSPACE_FR } from '../fr/workspace';

export const WORKSPACE_EN: typeof WORKSPACE_FR = {
  status: {
    TRIAL: 'Trial',
    TRIAL_ENDED: 'Trial ended',
    ACTIVE: 'Active',
    SUSPENDED: 'Suspended',
    DEACTIVATED: 'Deactivated'
  },
  loadError: {
    title: 'Unable to load the workspace',
    description: 'The workspace settings could not be retrieved.'
  },
  identity: {
    title: 'Company identity',
    description:
      'Visible to your team, in the widget and in the emails sent to customers.',
    dirty: 'Unsaved changes',
    clean: 'No changes',
    empty: 'Not set'
  },
  fields: {
    name: 'Company name',
    sector: 'Industry',
    teamSize: 'Size',
    timezone: 'Time zone',
    defaultLocale: 'Default language',
    website: 'Website',
    supportEmail: 'Support email',
    supportEmailPlaceholder: 'support@company.com'
  },
  logo: {
    title: 'Logo',
    hint: 'Square PNG, JPEG or WebP, at least {{size}} px, up to {{max}} MB',
    add: 'Add',
    change: 'Change',
    remove: 'Remove',
    updated: 'Logo updated',
    removed: 'Logo removed'
  },
  validation: {
    required: 'Required field',
    invalid: 'Invalid value',
    tooLong: 'Value too long'
  },
  subscription: {
    title: 'Subscription',
    manage: 'View plan and billing',
    headline: {
      TRIAL: 'Free trial',
      TRIAL_ENDED: 'Trial ended',
      ACTIVE: 'Active subscription',
      SUSPENDED: 'Subscription suspended',
      DEACTIVATED: 'Workspace deactivated'
    },
    detail: {
      TRIAL: 'Your trial is in progress',
      TRIAL_ENDED: 'Your trial is over',
      ACTIVE: 'Every feature of your workspace is available',
      SUSPENDED: 'Access to the workspace is suspended',
      DEACTIVATED: 'The workspace can no longer be accessed'
    },
    trialEnds: 'Ends on {{date}}',
    trialEnded: 'Ended on {{date}}',
    lastDay: 'Last day of the trial',
    daysLeft_one: '{{count}} day left',
    daysLeft_other: '{{count}} days left'
  },
  team: {
    title: 'Team',
    manage: 'Manage members',
    unavailable: 'Team figures are not available.',
    active_one: 'Active member',
    active_other: 'Active members',
    invited_one: 'Pending invitation',
    invited_other: 'Pending invitations',
    suspended_one: 'Suspended account',
    suspended_other: 'Suspended accounts'
  },
  plan: {
    eyebrow: 'Your subscription',
    team: 'Your team',
    teamHint: 'Today',
    meters: {
      ACTIVE: 'Active members',
      INVITED: 'Pending invitations',
      SUSPENDED: 'Suspended accounts'
    },
    details: 'Subscription details',
    detailsHint: 'Information about your Nexus AI workspace.',
    rows: {
      status: 'Status',
      createdAt: 'Workspace created on',
      trialEndsAt: 'Trial ends on'
    },
    billingSoon:
      'Plan selection, payment methods and invoices will appear here once billing opens.'
  }
};
