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
    overview: 'Overview',
    ai: 'Artificial intelligence',
    settings: 'Settings',
    dashboard: 'Dashboard',
    inbox: 'Inbox',
    contacts: 'Contacts',
    analytics: 'Analytics',
    assistant: 'AI assistant',
    knowledge: 'Knowledge base',
    automations: 'Automations',
    workspace: 'Company',
    members: 'Team',
    channels: 'Channels',
    collapse: 'Collapse menu',
    expand: 'Expand menu',
    trial: 'Free trial'
  },
  auth: {
    signIn: {
      title: 'Welcome back 👋',
      description: 'Sign in to your company workspace.',
      submit: 'Sign in',
      forgot: 'Forgot password?',
      noAccount: 'No account yet?',
      createAccount: 'Create a workspace'
    },
    signUp: {
      title: 'Create your workspace',
      description: '14-day free trial, no credit card required.',
      name: 'Your name',
      workspace: 'Company name',
      submit: 'Create my workspace',
      hasAccount: 'Already have an account?'
    },
    verify: {
      title: 'Verify your email',
      description: 'Enter the 6-digit code sent to {{email}}.',
      code: 'Verification code',
      submit: 'Verify',
      resend: 'Resend code',
      resent: 'A new code has been sent'
    },
    checkEmail: {
      title: 'Confirm this sign-in',
      description:
        'We don’t recognise this device. A sign-in link was sent to {{email}}: open it to continue.',
      hint: 'The link expires in {{minutes}} minutes. Check your spam folder too.',
      back: 'Back to sign in'
    },
    confirm: {
      title: 'Signing you in…',
      failed: 'Invalid or expired link',
      failedDescription: 'Request a new link by signing in again.'
    },
    forgot: {
      title: 'Forgot password',
      description:
        'Enter your email and we will send you a link to choose a new one.',
      submit: 'Send link',
      sent: 'If an account exists for this email, a link has just been sent.'
    },
    reset: {
      title: 'New password',
      description: 'Choose a password you don’t use anywhere else.',
      signOutOthers: 'Sign out my other devices',
      submit: 'Save password',
      done: 'Password changed. You can sign in.'
    },
    invitation: {
      title: 'Join {{workspace}}',
      description: 'You are invited as {{role}} with {{email}}.',
      submit: 'Accept invitation',
      invalid: 'This invitation is no longer valid'
    }
  },
  dashboard: {
    greeting: 'Hello {{name}}',
    subtitle: 'Here is {{workspace}}’s activity over the last 30 days.',
    recent: 'Recent conversations',
    recentEmpty: 'No conversations yet. Connect a channel to get started.',
    openInbox: 'Open inbox',
    setup: 'Get started',
    setupDescription: 'Four steps for the AI to answer your customers.',
    steps: {
      channels: 'Connect a channel',
      knowledge: 'Add your content to the knowledge base',
      assistant: 'Set the assistant’s tone and autonomy',
      members: 'Invite your team'
    }
  },
  stats: {
    conversations: 'Conversations',
    open: '{{count}} open',
    aiResolution: 'Resolved by AI',
    aiResolutionHint: 'Without human help',
    transfer: 'Handed to the team',
    firstResponse: 'First response',
    firstResponseHint: 'Average time',
    received: 'Messages received',
    sent: 'Messages sent',
    autoReplies: 'AI replies',
    byChannel: 'Conversations by channel',
    noData: 'No data for this period yet.'
  },
  analytics: {
    title: 'Analytics',
    description:
      'Measure workload, response speed and the share handled by AI.',
    range: '{{days}} days'
  },
  inbox: {
    title: 'Inbox',
    status: {
      OPEN: 'Open',
      PENDING: 'Pending',
      RESOLVED: 'Resolved',
      ALL: 'All'
    },
    empty: 'No conversations here',
    emptyDescription:
      'New messages from your channels will show up here in real time.',
    select: 'Select a conversation',
    selectDescription: 'Pick a conversation from the list to read and reply.',
    reply: 'Reply',
    note: 'Internal note',
    replyPlaceholder: 'Write your reply… (Ctrl + Enter to send)',
    notePlaceholder: 'Note visible to the team only…',
    send: 'Send',
    resolve: 'Resolve',
    reopen: 'Reopen',
    details: 'Details',
    assignee: 'Assignee',
    unassigned: 'Unassigned',
    assignToMe: 'Assign to me',
    priority: 'Priority',
    aiMode: 'AI mode',
    summary: 'Summary',
    noSummary: 'No summary yet. Use “Summarise” in Copilot.',
    ai: 'AI',
    confidence: '{{value}} confidence',
    copilot: 'Copilot',
    copilotSuggestion: 'Copilot suggestion',
    useSuggestion: 'Use',
    actions: {
      suggest: 'Suggest a reply',
      rephrase: 'Rephrase',
      fix: 'Fix',
      formal: 'Professional tone',
      summarize: 'Summarise'
    },
    priorityLabels: {
      LOW: 'Low',
      NORMAL: 'Normal',
      HIGH: 'High',
      URGENT: 'Urgent'
    },
    aiModes: {
      AUTO: 'Automatic',
      COPILOT: 'Copilot (human approves)',
      OFF: 'Off'
    }
  },
  contacts: {
    title: 'Contacts',
    description: 'Your customers, whatever channel they used to reach you.',
    channels: 'Channels',
    tags: 'Tags',
    conversations: 'Conversations',
    updated: 'Last activity',
    empty: 'No contacts',
    emptyDescription:
      'Contacts are created automatically from the first message received.'
  },
  assistant: {
    title: 'AI assistant',
    description:
      'Define how the AI answers your customers and when it hands over.',
    identity: 'Identity',
    name: 'Assistant name',
    language: 'Reply language',
    languageAuto: 'Customer’s language',
    autonomy: 'Autonomy',
    autoReply: 'Reply automatically',
    autoReplyHint:
      'Otherwise the AI only suggests replies to the team (Copilot).',
    threshold: 'Confidence threshold: {{value}}',
    thresholdHint: 'Below it, the AI suggests instead of replying.',
    model: 'Model',
    provider: 'Provider',
    instructions: 'Instructions',
    systemPrompt: 'Tone and content instructions',
    systemPromptHint: 'E.g. be friendly, never promise a delivery date.',
    handoff: 'Handoff message',
    handoffHint: 'Sent to the customer when the AI hands over to the team.'
  },
  knowledge: {
    title: 'Knowledge base',
    description:
      'The AI answers only from this content: FAQs, terms, product sheets…',
    add: 'Add content',
    fromUrl: 'Web page',
    fromText: 'Text',
    docTitle: 'Title',
    url: 'Page URL',
    content: 'Content',
    added: 'Content added: indexing in progress',
    chunks: '{{count}} passages',
    empty: 'No content',
    emptyDescription: 'Add your FAQ or help pages so the AI can answer.',
    test: 'Test a question',
    testDescription: 'See which passages the AI would retrieve.',
    testPlaceholder: 'E.g. What are your delivery times?',
    noResult: 'No relevant passage.',
    status: {
      PENDING: 'Pending',
      PROCESSING: 'Indexing…',
      READY: 'Ready',
      FAILED: 'Failed'
    }
  },
  automations: {
    title: 'Automations',
    description: 'Automatically assign, prioritise and tag conversations.',
    new: 'New automation',
    when: 'When',
    if: 'If',
    then: 'Then',
    value: 'Value',
    created: 'Automation created',
    empty: 'No automations',
    emptyDescription:
      'Example: if the message contains “refund”, set high priority.',
    triggers: {
      conversation: {
        created: 'New conversation',
        resolved: 'Conversation resolved'
      },
      message: {
        received: 'Message received'
      }
    },
    fields: {
      channel: 'Channel is',
      text_contains: 'Message contains',
      contact_tag: 'Contact has tag',
      is_new_conversation: 'New conversation (true/false)'
    },
    actionTypes: {
      assign: 'Assign to member (id)',
      set_priority: 'Set priority',
      set_status: 'Set status',
      set_ai_mode: 'Set AI mode',
      add_contact_tag: 'Add a tag to the contact'
    }
  },
  settings: {
    workspace: {
      title: 'Company',
      description: 'Information shown to your team and used by the assistant.',
      name: 'Company name',
      sector: 'Industry',
      website: 'Website',
      supportEmail: 'Support email',
      timezone: 'Time zone',
      plan: 'Plan'
    },
    members: {
      title: 'Team',
      description: 'Invite colleagues and choose what each one can do.',
      invite: 'Invite',
      emails: 'Emails (comma separated)',
      role: 'Role',
      lastActive: 'Last active',
      invited: '{{count}} invitation(s) sent',
      pending: 'Pending invitations',
      expires: 'Expires {{date}}',
      revoke: 'Revoke',
      remove: 'Remove from team',
      you: 'you',
      statuses: {
        ACTIVE: 'Active',
        INVITED: 'Invited',
        SUSPENDED: 'Suspended'
      }
    },
    channels: {
      title: 'Channels',
      description:
        'Connect your company’s messaging apps: messages land in the inbox.',
      connect: 'Connect',
      connected: 'Connected channels',
      add: 'Add a channel',
      disconnect: 'Disconnect',
      publicKey: 'Widget public key',
      empty: 'No channel connected',
      metaDone: 'Channel connected',
      metaPending: 'Connecting to Meta…',
      hints: {
        WHATSAPP: 'WhatsApp Business via Meta',
        INSTAGRAM: 'Direct messages of your business account',
        MESSENGER: 'Messages from your Facebook page',
        WEB_CHAT: 'Chat widget on your website'
      },
      statuses: {
        CONNECTED: 'Connected',
        PENDING_REVIEW: 'Under review',
        ERROR: 'Error',
        DISCONNECTED: 'Disconnected'
      }
    }
  },
  notifications: {
    title: 'Notifications',
    empty: 'You’re all caught up',
    markAll: 'Mark all as read'
  },
  roles: {
    OWNER: 'Owner',
    ADMIN: 'Admin',
    SUPERVISOR: 'Supervisor',
    AGENT: 'Agent'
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
