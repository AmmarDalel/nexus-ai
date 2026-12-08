/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type {
  SignInResponse,
  SignUpResponse,
  WorkspaceRole,
  WorkspaceSession
} from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type AuthenticatedResponse = {
  status: 'AUTHENTICATED';
  accessToken: string;
  session: WorkspaceSession;
};

export type InvitationPreview = {
  email: string;
  workspace: string;
  role: WorkspaceRole;
  roleLabel: string;
  hasAccount: boolean;
};

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const authApi = {
  signIn: (body: { email: string; password: string }) =>
    http.post<SignInResponse>('/auth/sign-in', body),
  signUp: (body: {
    name: string;
    email: string;
    password: string;
    workspaceName: string;
  }) => http.post<SignUpResponse>('/auth/sign-up', body),
  verifyEmail: (body: { email: string; code: string }) =>
    http.post<AuthenticatedResponse>('/auth/verify-email', body),
  resendVerification: (body: { email: string }) =>
    http.post<void>('/auth/resend-verification', body),
  confirmSignIn: (body: { token: string }) =>
    http.post<AuthenticatedResponse>('/auth/confirm-sign-in', body),
  forgotPassword: (body: { email: string }) =>
    http.post<void>('/auth/forgot-password', body),
  resetPassword: (body: {
    token: string;
    password: string;
    signOutOtherDevices?: boolean;
  }) => http.post<void>('/auth/reset-password', body),
  getInvitation: (token: string) =>
    http.get<InvitationPreview>(
      `/auth/invitations/${encodeURIComponent(token)}`
    ),
  acceptInvitation: (body: { token: string; name: string; password: string }) =>
    http.post<AuthenticatedResponse>('/auth/invitations/accept', body)
};
