/* -------------------------------------------------------------------------- */
/*                              Success messages                              */
/* -------------------------------------------------------------------------- */

// One domain per module: SUCCESS_MESSAGES.<domain>.<ACTION>, read by @ResponseMessage().
export const SUCCESS_MESSAGES = {
  common: { HEALTH: 'Service is healthy' },
  auth: {
    SIGN_UP: 'Check your inbox to confirm your email address',
    VERIFY_EMAIL: 'Email address confirmed',
    RESEND_VERIFICATION: 'If an unverified account exists, a new link has been sent',
    SIGN_IN: 'Signed in successfully',
    REFRESH: 'Session renewed',
    SIGN_OUT: 'Signed out successfully',
    SIGN_OUT_ALL: 'Signed out from every device',
    ME: 'Current session retrieved',
    FORGOT_PASSWORD: 'If an account exists for this email, a reset link has been sent',
    RESET_PASSWORD: 'Password reset successfully',
    CHANGE_PASSWORD: 'Password changed successfully',
  },
  platformAuth: {
    SIGN_IN: 'A sign-in code has been sent by email',
    VERIFY_CODE: 'Signed in successfully',
    REFRESH: 'Session renewed',
    SIGN_OUT: 'Signed out successfully',
    ME: 'Current admin retrieved',
  },
  members: {
    LIST: 'Members retrieved',
    SUMMARY: 'Members summary retrieved',
    DETAIL: 'Member retrieved',
    ACTIVITY: 'Member activity retrieved',
    CHANGE_ROLE: 'Member role updated',
    SUSPEND: 'Member suspended',
    REACTIVATE: 'Member reactivated',
    REMOVE: 'Member removed',
  },
  workspace: {
    DETAIL: 'Workspace settings retrieved',
    UPDATE: 'Workspace settings updated',
    UPDATE_LOGO: 'Workspace logo updated',
    REMOVE_LOGO: 'Workspace logo removed',
  },
  invitations: {
    LIST: 'Pending invitations retrieved',
    CREATE: 'Invitation sent',
    RESEND: 'Invitation sent again',
    REVOKE: 'Invitation revoked',
    PREVIEW: 'Invitation retrieved',
    ACCEPT: 'Invitation accepted',
  },
} as const;
