/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { MemberStatus, WorkspaceRole } from './roles';

/* -------------------------------------------------------------------------- */
/*                                   Members                                  */
/* -------------------------------------------------------------------------- */

export interface WorkspaceMemberItem {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: WorkspaceRole;
  status: MemberStatus;
  joinedAt: string;
  lastLoginAt: string | null;
}

export interface PendingInvitationItem {
  id: string;
  email: string;
  role: WorkspaceRole;
  invitedByName: string | null;
  createdAt: string;
  expiresAt: string;
  isExpired: boolean;
}

/** Head count of the workspace, shown above the member list. */
export interface MembersSummary {
  active: number;
  suspended: number;
  /** Invitations not accepted yet, expired ones included: they can still be sent again. */
  invited: number;
  /** Members per role, suspended ones included. */
  byRole: Record<WorkspaceRole, number>;
}

/** Public preview shown on the invitation page, before the account is created. */
export interface InvitationPreview {
  email: string;
  role: WorkspaceRole;
  workspaceName: string;
  inviterName: string | null;
}

/** Invitation links stay valid for 7 days. */
export const INVITATION_TTL_DAYS = 7;

/* -------------------------------------------------------------------------- */
/*                                  Activity                                  */
/* -------------------------------------------------------------------------- */

/** What a member's page tells about their account, read from the audit trail. */
export const MEMBER_ACTIVITY_TYPES = [
  'CREATED_WORKSPACE',
  'JOINED',
  'SIGNED_IN',
  'PASSWORD_CHANGED',
  'ROLE_CHANGED',
  'SUSPENDED',
  'REACTIVATED'
] as const;
export type MemberActivityType = (typeof MEMBER_ACTIVITY_TYPES)[number];

export interface MemberActivityItem {
  id: string;
  type: MemberActivityType;
  at: string;
  /** Who did it, when someone else acted on the member; null when the member acted themselves. */
  actorName: string | null;
  /** ROLE_CHANGED only. */
  fromRole: WorkspaceRole | null;
  toRole: WorkspaceRole | null;
}

/** Entries shown on a member's page, most recent first. */
export const MEMBER_ACTIVITY_LIMIT = 20;
