/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { WorkspaceRole } from '@nexus/shared';

/* -------------------------------------------------------------------------- */
/*                                 Interfaces                                 */
/* -------------------------------------------------------------------------- */

/** Request origin, stored with sessions and audit entries. */
export interface ClientMeta {
  ip: string | null;
  userAgent: string | null;
}

/** Signed claims of a workspace access token. The role is deliberately absent: it is read fresh. */
export interface WorkspaceAccessTokenPayload {
  sub: string;
  /** Workspace id. */
  wid: string;
  /** Membership id. */
  mid: string;
  /** Session family id. */
  sid: string;
}

export interface PlatformAccessTokenPayload {
  sub: string;
  sid: string;
}

/** A token whose signature and claims were checked: carries its expiry (seconds since epoch). */
export type VerifiedToken<T> = T & { exp: number };

/** Authenticated workspace member, attached to the request by the AuthGuard. */
export interface WorkspaceAuth {
  realm: 'workspace';
  userId: string;
  memberId: string;
  workspaceId: string;
  role: WorkspaceRole;
  sessionFamilyId: string;
}

/** Authenticated Nexus AI team member (admin console). */
export interface PlatformAuth {
  realm: 'platform';
  platformAdminId: string;
  sessionFamilyId: string;
}

export type RequestAuth = WorkspaceAuth | PlatformAuth;
