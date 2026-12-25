/* -------------------------------------------------------------------------- */
/*                           Translations EN · Team                           */
/* -------------------------------------------------------------------------- */

import { ROLE_LABELS } from '@nexus/shared';
import type { TEAM_FR } from '../fr/team';

export const TEAM_EN: typeof TEAM_FR = {
  title: 'Team and access',
  description:
    'Manage the members of your team and control their access to the platform.',
  invite: 'Invite members',
  you: 'You',
  roles: ROLE_LABELS.en,
  roleDescriptions: {
    OWNER: 'Full control of the workspace, the subscription and billing',
    ADMIN:
      'Runs day-to-day operations: members, channels, AI, knowledge base, automations and analytics',
    SUPERVISOR:
      'Oversees their team: assigns conversations and follows performance',
    AGENT: 'Answers the conversations assigned to them, helped by the Copilot'
  },
  status: {
    ACTIVE: 'Active',
    SUSPENDED: 'Suspended',
    INVITED: 'Invited',
    EXPIRED: 'Invitation expired'
  },
  sections: {
    label: 'Team sections',
    members: 'Members',
    workspace: 'Workspace',
    roles: 'Roles',
    plan: 'Plan and billing'
  },
  stats: {
    label: 'Team summary',
    filtered: 'Filtered',
    menu: 'Options: {{label}}',
    filterBy: 'Filter the list: {{status}}',
    active_one: 'Active member',
    active_other: 'Active members',
    ofTotal: 'of {{count}}',
    showActive: 'Show active members',
    invited_one: 'Pending invitation',
    invited_other: 'Pending invitations',
    showInvitations: 'Show invitations',
    resendAll: 'Resend all',
    sent: 'Sent {{when}}',
    resend: 'Resend',
    noInvitation: 'No pending invitation',
    inviteShort: 'Invite',
    suspended_one: 'Suspended account',
    suspended_other: 'Suspended accounts',
    showSuspended: 'Show suspended accounts',
    reactivateAll: 'Reactivate all',
    seen: 'Seen {{when}}',
    allActive: 'Every account is active',
    roles: 'Roles breakdown',
    members_one: 'member',
    members_other: 'members',
    showRoles: 'View roles'
  },
  filters: {
    search: 'Search for a member…',
    role: 'Filter by role',
    allRoles: 'All roles',
    status: 'Filter by status',
    allStatuses: 'All statuses',
    reset: 'Reset filters'
  },
  view: {
    label: 'Display mode',
    list: 'List',
    grid: 'Grid'
  },
  table: {
    caption: 'Workspace members',
    member: 'Member',
    role: 'Role',
    status: 'Status',
    lastActivity: 'Last activity',
    actions: 'Actions'
  },
  activity: {
    invitedBy: 'Invited by {{name}}',
    never: 'Never signed in',
    invited: 'Invited {{when}}',
    expired: 'Link expired'
  },
  pagination: {
    label: 'Pagination',
    range_one: 'Showing {{from}} to {{to}} of {{count}} member',
    range_other: 'Showing {{from}} to {{to}} of {{count}} members',
    previous: 'Previous page',
    next: 'Next page',
    page: 'Page {{page}}'
  },
  empty: {
    title: 'No member found',
    description: 'Change the search or the filters.'
  },
  loadError: {
    title: 'The team could not be loaded',
    description: 'Check your connection, then try again.'
  },
  actions: {
    menu: 'Actions for {{name}}',
    open: 'View profile',
    changeRole: 'Change role',
    suspend: 'Suspend',
    reactivate: 'Reactivate',
    remove: 'Remove from workspace',
    resend: 'Resend invitation',
    revoke: 'Cancel invitation'
  },
  inviteDialog: {
    title: 'Invite members',
    description: 'They receive a link valid for {{days}} days.',
    emails: 'Emails, separated by commas',
    emailsPlaceholder: 'karim@company.com, sara@company.com',
    emailsHint: 'Up to {{max}} addresses at once.',
    role: 'Role',
    submit: 'Send invitations',
    pending: 'Sending…',
    required: 'Enter at least one address.',
    invalid: 'Invalid address: {{emails}}',
    tooMany: 'No more than {{max}} addresses at once.',
    sent_one: 'Invitation sent to {{email}}.',
    sent_other: '{{count}} invitations sent.',
    failed: 'Not sent to {{email}}: {{reason}}'
  },
  roleDialog: {
    title: 'Change role',
    note: 'The new role applies immediately, on all their devices.',
    submit: 'Save',
    pending: 'Saving…',
    success: '{{name}} is now {{role}}.'
  },
  confirm: {
    suspend: {
      title: 'Suspend {{name}}?',
      description:
        '<b>{{name}}</b> will no longer be able to sign in, and their sessions end immediately. You can restore their access at any time.',
      confirm: 'Suspend',
      success: 'Access suspended for {{name}}.'
    },
    reactivate: {
      title: 'Reactivate {{name}}?',
      description:
        '<b>{{name}}</b> will be able to sign in again, with the same role.',
      confirm: 'Reactivate',
      success: 'Access restored for {{name}}.'
    },
    remove: {
      title: 'Remove {{name}}?',
      description:
        '<b>{{name}}</b> loses access immediately and their account is deleted. This cannot be undone.',
      confirm: 'Remove',
      success: '{{name}} was removed from the workspace.'
    },
    revoke: {
      title: 'Cancel the invitation?',
      description: 'The link sent to <b>{{email}}</b> will stop working.',
      confirm: 'Cancel invitation',
      success: 'Invitation cancelled.'
    },
    keep: 'Back',
    pending: 'One moment…'
  },
  resent: 'Invitation sent again to {{email}}.',
  time: {
    standalone: {
      now: 'Just now',
      minutes: '{{count}} min ago',
      hours: '{{count}} h ago',
      yesterday: 'Yesterday',
      days: '{{count}} d ago',
      date: '{{date}}'
    },
    inline: {
      now: 'just now',
      minutes: '{{count}} min ago',
      hours: '{{count}} h ago',
      yesterday: 'yesterday',
      days: '{{count}} d ago',
      date: 'on {{date}}'
    }
  },
  grid: {
    since: 'Since {{date}}',
    expires: 'Expires on {{date}}'
  },
  selection: {
    label: 'Actions on the selection',
    count_one: '{{count}} selected',
    count_other: '{{count}} selected',
    all: 'Select all',
    row: 'Select {{name}}',
    changeRole: 'Change role…',
    resend: 'Resend',
    remove: 'Remove',
    clear: 'Clear selection'
  },
  bulk: {
    namesAndOthers_one: '{{names}} and {{count}} other',
    namesAndOthers_other: '{{names}} and {{count}} others',
    failed_one: '{{count}} action failed: {{reason}}',
    failed_other: '{{count}} actions failed: {{reason}}',
    suspend: {
      title_one: 'Suspend {{count}} member?',
      title_other: 'Suspend {{count}} members?',
      description_one:
        'This member will no longer be able to sign in and their sessions end immediately. You can reactivate their access at any time.',
      description_other:
        'These members will no longer be able to sign in and their sessions end immediately. You can reactivate their access at any time.',
      confirm: 'Suspend',
      success_one: '{{count}} access suspended.',
      success_other: '{{count}} accesses suspended.'
    },
    reactivate: {
      title_one: 'Reactivate {{count}} account?',
      title_other: 'Reactivate {{count}} accounts?',
      description_one:
        'This member will be able to sign in again, with the role they had.',
      description_other:
        'These members will be able to sign in again, with the role they had.',
      confirm: 'Reactivate',
      success_one: '{{count}} access restored.',
      success_other: '{{count}} accesses restored.'
    },
    remove: {
      title_one: 'Remove {{count}} person?',
      title_other: 'Remove {{count}} people?',
      description_one:
        'Access is removed immediately: a member’s account is deleted, an invitation is revoked. This cannot be undone.',
      description_other:
        'Access is removed immediately: members’ accounts are deleted, invitations are revoked. This cannot be undone.',
      confirm: 'Remove',
      success_one: '{{count}} person removed from the workspace.',
      success_other: '{{count}} people removed from the workspace.'
    },
    changeRole: {
      title_one: 'Make {{count}} member {{role}}?',
      title_other: 'Make {{count}} members {{role}}?',
      description_one:
        'The new role applies immediately, on all their devices.',
      description_other:
        'The new role applies immediately, on all their devices.',
      confirm: 'Change role',
      success_one: '{{count}} member is now {{role}}.',
      success_other: '{{count}} members are now {{role}}.'
    },
    resend: {
      title_one: 'Resend {{count}} invitation?',
      title_other: 'Resend {{count}} invitations?',
      description_one: 'A new link is sent to this address.',
      description_other: 'A new link is sent to each address.',
      confirm: 'Resend',
      success_one: '{{count}} invitation sent again.',
      success_other: '{{count}} invitations sent again.'
    }
  },
  detail: {
    back: 'Members',
    memberSince: 'Member since {{date}}',
    selfNote:
      'This is your account: another administrator manages your access.',
    suspendedTitle: 'Access suspended',
    suspendedDescription:
      'This member can no longer sign in. Their data and history are kept.',
    tabs: {
      label: 'Member details',
      info: 'Information',
      permissions: 'Permissions',
      activity: 'Recent activity'
    },
    info: {
      title: 'Information',
      description: 'Identity, access and security of the account.',
      profile: 'Profile',
      access: 'Access and security',
      name: 'Full name',
      email: 'Email',
      joinedAt: 'Member since',
      role: 'Role',
      signInMethod: 'Sign-in method',
      password: 'Email and password',
      lastActivity: 'Last activity'
    },
    activity: {
      title: 'Recent activity',
      description: 'Sign-ins, role and access changes, newest first.',
      empty: 'No activity yet',
      error: 'Could not load the activity',
      by: 'by {{name}}',
      types: {
        CREATED_WORKSPACE: 'Created the workspace',
        JOINED: 'Joined the workspace',
        SIGNED_IN: 'Signed in',
        PASSWORD_CHANGED: 'Changed their password',
        ROLE_CHANGED: 'Role changed: {{from}} → {{to}}',
        SUSPENDED: 'Access suspended',
        REACTIVATED: 'Access restored'
      }
    },
    permissions: {
      title: 'Permissions',
      description: 'Granted by the {{role}} role · {{count}} of {{total}}',
      compare: 'Compare roles',
      excluded: 'Not included in this role'
    },
    notFound: {
      title: 'This member no longer exists',
      description: 'They may have been removed from the workspace.',
      back: 'Back to members'
    }
  },
  roleCards: {
    label: 'Available roles',
    members_one: 'member',
    members_other: 'members',
    permissions: '{{count}} of {{total}} permissions',
    showMembers: 'View members: {{role}}'
  },
  matrix: {
    title: 'Roles and permissions',
    description:
      'What each role can do in the workspace. Roles are fixed and the same for every team.',
    feature: 'Feature',
    allowed: 'Allowed',
    denied: 'Not allowed'
  },
  permissions: {
    workspaceManage: 'Manage the workspace',
    billingManage: 'Manage the subscription and billing',
    membersManage: 'Manage members',
    channelsManage: 'Connect channels',
    aiConfigure: 'Configure the AI',
    knowledgeManage: 'Manage the knowledge base',
    automationsManage: 'Create automations',
    conversationsReadAll: 'See all conversations',
    conversationsReadTeam: 'See their team’s conversations',
    conversationsReadAssigned: 'See their assigned conversations',
    conversationsAssign: 'Assign conversations',
    conversationsReply: 'Reply to customers',
    copilotUse: 'Use the AI Copilot',
    analyticsRead: 'View analytics',
    analyticsReadAgents: 'View agent performance'
  }
};
