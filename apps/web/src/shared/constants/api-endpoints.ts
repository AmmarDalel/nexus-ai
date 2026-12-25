/* -------------------------------------------------------------------------- */
/*                                API endpoints                               */
/* -------------------------------------------------------------------------- */

// Paths relative to the API base URL (env.api.baseUrl).

export const AUTH_ENDPOINTS = {
  signUp: '/auth/sign-up',
  verifyEmail: '/auth/verify-email',
  resendVerification: '/auth/verify-email/resend',
  signIn: '/auth/sign-in',
  refresh: '/auth/refresh',
  signOut: '/auth/sign-out',
  me: '/auth/me',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password'
} as const;

export const INVITATION_ENDPOINTS = {
  preview: '/invitations/preview',
  accept: '/invitations/accept'
} as const;

export const WORKSPACE_ENDPOINTS = {
  settings: '/workspace',
  logo: '/workspace/logo'
} as const;

export const WORKSPACE_MEMBER_ENDPOINTS = {
  list: '/workspace/members',
  summary: '/workspace/members/summary',
  detail: (memberId: string) => `/workspace/members/${memberId}`,
  activity: (memberId: string) => `/workspace/members/${memberId}/activity`,
  role: (memberId: string) => `/workspace/members/${memberId}/role`,
  suspend: (memberId: string) => `/workspace/members/${memberId}/suspend`,
  reactivate: (memberId: string) => `/workspace/members/${memberId}/reactivate`,
  remove: (memberId: string) => `/workspace/members/${memberId}`
} as const;

export const WORKSPACE_INVITATION_ENDPOINTS = {
  list: '/workspace/invitations',
  create: '/workspace/invitations',
  resend: (invitationId: string) =>
    `/workspace/invitations/${invitationId}/resend`,
  revoke: (invitationId: string) => `/workspace/invitations/${invitationId}`
} as const;
