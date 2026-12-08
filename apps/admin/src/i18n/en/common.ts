/* -------------------------------------------------------------------------- */
/*                              Translations EN                               */
/* -------------------------------------------------------------------------- */

// Les messages d'erreur (errors.*) sont générés depuis le catalogue de @nexus/shared.

export const TRANSLATIONS_EN = {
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
    password: 'Password',
    createdAt: 'Created',
    never: 'Never',
    none: 'None',
    confirmDelete: 'Confirm deletion?',
    previous: 'Previous',
    next: 'Next',
    pageOf: 'Page {{page}} of {{total}}',
    signOut: 'Sign out',
    theme: 'Theme',
    light: 'Light',
    dark: 'Dark',
    language: 'Language',
    required: 'Required field',
    invalidEmail: 'Invalid email address',
    passwordRule:
      'At least 8 characters, with an uppercase letter, a lowercase letter and a digit',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    copy: 'Copy',
    copied: 'Copied',
    enabled: 'Enabled',
    disabled: 'Disabled',
    retry: 'Retry'
  },
  nav: {
    platform: 'Platform',
    ai: 'Artificial intelligence',
    security: 'Security',
    overview: 'Overview',
    workspaces: 'Companies',
    aiProviders: 'AI providers',
    aiUsage: 'AI usage',
    audit: 'Audit log',
    collapse: 'Collapse menu',
    expand: 'Expand menu',
    platformAdmin: 'Platform Admin'
  },
  auth: {
    signIn: {
      title: 'Nexus AI console',
      description: 'Restricted to the Nexus AI team.',
      submit: 'Continue'
    },
    code: {
      title: 'Security code',
      description: 'Enter the 6-digit code sent to {{email}}.',
      label: 'Code',
      submit: 'Sign in',
      back: 'Use another account'
    }
  },
  overview: {
    title: 'Overview',
    description:
      'Platform health: customers, recurring revenue and AI usage over 30 days.',
    workspaces: 'Companies',
    workspacesHint: '{{active}} active · {{trial}} on trial',
    suspended: '{{count}} suspended',
    users: 'Users',
    mrr: 'Monthly recurring revenue',
    aiConversations: 'Conversations handled by AI',
    aiCost: 'AI cost (30 d)'
  },
  workspaces: {
    title: 'Companies',
    description: 'All Nexus AI customer companies.',
    new: 'New company',
    slug: 'Slug',
    owner: 'Owner',
    ownerEmail: 'Owner email',
    plan: 'Plan',
    members: 'Members',
    trialDays: 'Trial days',
    created: 'Company created: invitation sent to the owner',
    empty: 'No companies',
    statuses: {
      TRIAL: 'Trial',
      ACTIVE: 'Active',
      PAST_DUE: 'Past due',
      SUSPENDED: 'Suspended',
      DEACTIVATED: 'Deactivated'
    }
  },
  workspace: {
    back: 'All companies',
    channels: 'Channels',
    conversations: 'Conversations (30 d)',
    aiCost: 'AI cost (30 d)',
    suspendReason: 'Suspension reason',
    changePlan: 'Change plan',
    suspend: 'Suspend',
    reactivate: 'Reactivate',
    deactivate: 'Deactivate permanently',
    deactivateHint: 'Type “{{slug}}” to confirm.',
    reason: 'Reason',
    notifyOwner: 'Notify the owner by email',
    danger: 'Danger zone',
    access: 'Exceptional access',
    accessHint:
      'Temporary read access, justified by a support ticket, logged and notified to the customer.',
    ticket: 'Ticket reference',
    justification: 'Justification',
    duration: 'Duration (minutes)',
    grant: 'Grant access',
    done: 'Done'
  },
  providers: {
    title: 'AI providers',
    description:
      'Default models, API keys and automatic fallback when unavailable.',
    defaultModel: 'Default model',
    fallback: 'Fallback',
    apiKey: 'New API key',
    apiKeyHint:
      'Encrypted at rest, never shown again. Leave empty to keep the current key.',
    hasKey: 'Key configured',
    noKey: 'No key'
  },
  usage: {
    title: 'AI usage',
    description: 'Calls, tokens and cost per day, provider and model.',
    day: 'Day',
    model: 'Model',
    calls: 'Calls',
    tokens: 'Tokens (in / out)',
    cost: 'Cost',
    errors: 'Errors',
    empty: 'No calls in this period'
  },
  audit: {
    title: 'Audit log',
    description:
      'Sensitive admin and company actions, timestamped and immutable.',
    action: 'Action',
    actor: 'Actor',
    target: 'Target',
    date: 'Date',
    filter: 'Filter by action (e.g. tenant.)',
    empty: 'No entries'
  },
  errors: {
    errorTitle: 'Error',
    successTitle: 'Success',
    unknown: 'Unknown error',
    network: 'Cannot reach the server. Check your connection.',
    nest: {
      notFound: 'Route not found',
      unauthorized: 'Unauthorized',
      accessDenied: 'Access denied, permissions required',
      validation: 'Validation error',
      unexpectedError: 'An unexpected error occurred. Please try again later',
      tooManyRequests: 'Too many requests, please slow down'
    },
    auth: {
      wrongCredentials: 'Wrong credentials',
      authRequired: 'Authorization is required',
      invalidRefreshToken: 'Invalid refresh token',
      missingRefreshToken: 'Missing refresh token',
      emailIsAlreadyUsed: 'Email is already used',
      emailIsNotVerified: 'Email is not verified, a new code has been sent',
      invalidCode: 'Invalid or expired code',
      invalidOrExpiredLink: 'This link is invalid or has expired',
      accountSuspended: 'Your access to this workspace is suspended',
      noActiveWorkspace: 'No active workspace for this account',
      workspaceSuspended: 'This workspace is suspended',
      platformAuthRequired: 'Platform session is required',
      invitationInvalid: 'This invitation is no longer valid',
      samePassword: 'New password must be different from the old one'
    },
    member: {
      memberNotFound: 'Member not found',
      cannotEditOwner: 'The owner cannot be modified',
      cannotEditSelf: 'You cannot modify your own access',
      alreadyMember: 'This person is already a member',
      invitationNotFound: 'Invitation not found'
    },
    workspace: {
      workspaceNotFound: 'Workspace not found',
      slugAlreadyUsed: 'This identifier is already used',
      invalidTransferTarget: 'Invalid ownership transfer target',
      slugConfirmationMismatch:
        'The confirmation does not match the workspace identifier',
      invalidStatusTransition: 'This status change is not allowed'
    },
    channel: {
      channelNotFound: 'Channel not found',
      unsupportedChannel: 'Unsupported channel',
      widgetNotFound: 'Unknown widget',
      widgetDisabled: 'This widget is disabled',
      invalidWebhookSignature: 'Invalid webhook signature',
      oauthStateExpired: 'The connection session has expired, please retry',
      oauthDenied: 'Authorization was denied by the provider',
      whatsappWindowClosed: '24h window closed: use an approved template'
    },
    contact: {
      contactNotFound: 'Contact not found',
      cannotMergeSameContact: 'Choose two different contacts'
    },
    conversation: {
      conversationNotFound: 'Conversation not found',
      assigneeNotFound: 'Assignee not found'
    },
    ai: {
      providerNotConfigured: 'No AI provider is configured',
      providerNotFound: 'AI provider not found',
      providerUnavailable: 'The AI provider is temporarily unavailable'
    },
    knowledge: {
      documentNotFound: 'Document not found',
      documentFetchFailed: 'The page could not be fetched'
    },
    automation: {
      workflowNotFound: 'Automation not found'
    },
    notification: {
      notificationNotFound: 'Notification not found'
    },
    storage: {
      storageUnavailable: 'Storage is temporarily unavailable',
      storageObjectNotFound: 'File not found'
    }
  }
};
