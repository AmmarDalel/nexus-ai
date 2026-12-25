/* -------------------------------------------------------------------------- */
/*                                Audit actions                               */
/* -------------------------------------------------------------------------- */

// Stable identifiers (`<domain>.<action>`): dashboards and alerts filter on them.
export const AUDIT_ACTIONS = {
  SIGN_UP: 'auth.sign_up',
  SIGN_IN: 'auth.sign_in',
  SIGN_IN_LOCKED: 'auth.sign_in_locked',
  SIGN_OUT_ALL: 'auth.sign_out_all',
  SESSION_REUSE_DETECTED: 'auth.session_reuse_detected',
  PASSWORD_CHANGED: 'auth.password_changed',
  PASSWORD_RESET: 'auth.password_reset',
  MEMBER_INVITED: 'member.invited',
  INVITATION_REVOKED: 'member.invitation_revoked',
  INVITATION_ACCEPTED: 'member.invitation_accepted',
  MEMBER_ROLE_CHANGED: 'member.role_changed',
  MEMBER_SUSPENDED: 'member.suspended',
  MEMBER_REACTIVATED: 'member.reactivated',
  MEMBER_REMOVED: 'member.removed',
  WORKSPACE_UPDATED: 'workspace.updated',
  WORKSPACE_LOGO_UPDATED: 'workspace.logo_updated',
  WORKSPACE_LOGO_REMOVED: 'workspace.logo_removed',
  PLATFORM_SIGN_IN: 'platform.sign_in',
  PLATFORM_SIGN_IN_LOCKED: 'platform.sign_in_locked',
  PLATFORM_SESSION_REUSE_DETECTED: 'platform.session_reuse_detected',
} as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[keyof typeof AUDIT_ACTIONS];
