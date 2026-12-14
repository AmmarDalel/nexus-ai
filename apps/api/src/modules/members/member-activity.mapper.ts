/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  WORKSPACE_ROLES,
  type MemberActivityItem,
  type MemberActivityType,
  type WorkspaceRole,
} from '@nexus/shared';
import { AUDIT_ACTIONS, type AuditAction } from 'src/utils/constants/audit.constant';
import type { Prisma } from 'src/utils/types';

/* -------------------------------------------------------------------------- */
/*                                   Mapping                                  */
/* -------------------------------------------------------------------------- */

/** Audit entries written by the member themselves (actor = their user). */
export const SELF_ACTIVITY: Partial<Record<AuditAction, MemberActivityType>> = {
  [AUDIT_ACTIONS.SIGN_UP]: 'CREATED_WORKSPACE',
  [AUDIT_ACTIONS.INVITATION_ACCEPTED]: 'JOINED',
  [AUDIT_ACTIONS.SIGN_IN]: 'SIGNED_IN',
  [AUDIT_ACTIONS.PASSWORD_CHANGED]: 'PASSWORD_CHANGED',
  [AUDIT_ACTIONS.PASSWORD_RESET]: 'PASSWORD_CHANGED',
};

/** Audit entries written by someone else about the member (target = their membership). */
export const MANAGED_ACTIVITY: Partial<Record<AuditAction, MemberActivityType>> = {
  [AUDIT_ACTIONS.MEMBER_ROLE_CHANGED]: 'ROLE_CHANGED',
  [AUDIT_ACTIONS.MEMBER_SUSPENDED]: 'SUSPENDED',
  [AUDIT_ACTIONS.MEMBER_REACTIVATED]: 'REACTIVATED',
};

export const ACTIVITY_LOG_SELECT = {
  id: true,
  action: true,
  actorId: true,
  metadata: true,
  createdAt: true,
} satisfies Prisma.AuditLogSelect;

type ActivityLog = Prisma.AuditLogGetPayload<{ select: typeof ACTIVITY_LOG_SELECT }>;

const asRole = (value: unknown): WorkspaceRole | null =>
  WORKSPACE_ROLES.includes(value as WorkspaceRole) ? (value as WorkspaceRole) : null;

/**
 * Only what the page needs leaves the server: never the IP, the device or free-form metadata.
 * `actorNames` maps the user ids of the people who acted on the member.
 */
export function mapActivity(
  log: ActivityLog,
  memberUserId: string,
  actorNames: ReadonlyMap<string, string>,
): MemberActivityItem {
  const action = log.action as AuditAction;
  const type = (SELF_ACTIVITY[action] ?? MANAGED_ACTIVITY[action]) as MemberActivityType;
  const metadata = (log.metadata ?? {}) as Record<string, unknown>;
  const byOther = log.actorId && log.actorId !== memberUserId;

  return {
    id: log.id,
    type,
    at: log.createdAt.toISOString(),
    actorName: byOther ? (actorNames.get(log.actorId!) ?? null) : null,
    fromRole: type === 'ROLE_CHANGED' ? asRole(metadata.from) : null,
    toRole: type === 'ROLE_CHANGED' ? asRole(metadata.to) : null,
  };
}
