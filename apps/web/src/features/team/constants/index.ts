/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LucideIcon } from 'lucide-react';
import {
  BookOpen,
  Bot,
  Building2,
  ChartColumn,
  CreditCard,
  Crown,
  Eye,
  Inbox,
  MessageSquare,
  Plug,
  Reply,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserRound,
  Users,
  UsersRound,
  Workflow
} from 'lucide-react';
import type { Permission, WorkspaceRole } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                   Lists                                    */
/* -------------------------------------------------------------------------- */

/** Rows per page, members and invitations together. */
export const TEAM_PAGE_SIZE = 10;

/** Invitations sent in one go from the dialog (each one is its own request). */
export const MAX_INVITES_PER_BATCH = 10;

/**
 * Status filter of the list. Members are ACTIVE or SUSPENDED; INVITED shows the invitations that
 * have not been accepted yet.
 */
export const TEAM_STATUS_FILTERS = ['ACTIVE', 'INVITED', 'SUSPENDED'] as const;
export type TeamStatusFilter = (typeof TEAM_STATUS_FILTERS)[number];

/* -------------------------------------------------------------------------- */
/*                                    Roles                                   */
/* -------------------------------------------------------------------------- */

type RoleStyle = {
  icon: LucideIcon;
  /** Pill of the role badge. */
  badge: string;
  /** Marker of the role: dots, avatars, legends. */
  dot: string;
  /** Filled segments of the role's permission bar. */
  segment: string;
};

/** One color per role, the same on the badges, the role cards and the member page. */
export const ROLE_STYLES: Record<WorkspaceRole, RoleStyle> = {
  OWNER: {
    icon: Crown,
    badge: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    dot: 'bg-violet-600 dark:bg-violet-400',
    segment: 'bg-violet-700 dark:bg-violet-400'
  },
  ADMIN: {
    icon: ShieldCheck,
    badge: 'bg-sky-500/10 text-sky-700 dark:text-sky-300',
    dot: 'bg-primary',
    segment: 'bg-teal-800 dark:bg-teal-400'
  },
  SUPERVISOR: {
    icon: Eye,
    badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    dot: 'bg-[#2f80ed]',
    segment: 'bg-blue-700 dark:bg-blue-400'
  },
  AGENT: {
    icon: UserRound,
    badge: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    segment: 'bg-emerald-600 dark:bg-emerald-400'
  }
};

/* -------------------------------------------------------------------------- */
/*                                 Permissions                                */
/* -------------------------------------------------------------------------- */

type PermissionMeta = {
  /** Translation key under team.permissions (ids contain ":", read by i18next as a namespace). */
  label: string;
  icon: LucideIcon;
};

export const PERMISSION_META = {
  'workspace:manage': { label: 'workspaceManage', icon: Building2 },
  'billing:manage': { label: 'billingManage', icon: CreditCard },
  'members:manage': { label: 'membersManage', icon: UsersRound },
  'channels:manage': { label: 'channelsManage', icon: Plug },
  'ai:configure': { label: 'aiConfigure', icon: Bot },
  'knowledge:manage': { label: 'knowledgeManage', icon: BookOpen },
  'automations:manage': { label: 'automationsManage', icon: Workflow },
  'conversations:read:all': { label: 'conversationsReadAll', icon: Inbox },
  'conversations:read:team': { label: 'conversationsReadTeam', icon: Users },
  'conversations:read:assigned': {
    label: 'conversationsReadAssigned',
    icon: MessageSquare
  },
  'conversations:assign': { label: 'conversationsAssign', icon: Send },
  'conversations:reply': { label: 'conversationsReply', icon: Reply },
  'copilot:use': { label: 'copilotUse', icon: Sparkles },
  'analytics:read': { label: 'analyticsRead', icon: ChartColumn },
  'analytics:read:agents': { label: 'analyticsReadAgents', icon: TrendingUp }
} as const satisfies Record<Permission, PermissionMeta>;
