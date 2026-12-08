/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import type {
  AssignableRole,
  Channel,
  ConnectionStatus,
  MemberItem,
  Plan,
  TenantStatus,
  WorkspaceRole
} from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type Workspace = {
  id: string;
  name: string;
  slug: string;
  sector: string | null;
  timezone: string;
  locale: string;
  logoUrl: string | null;
  website: string | null;
  supportEmail: string | null;
  plan: Plan;
  status: TenantStatus;
  trialEndsAt: string | null;
  createdAt: string;
};

export type PendingInvitation = {
  id: string;
  email: string;
  role: WorkspaceRole;
  expiresAt: string;
  createdAt: string;
};

export type ChannelConnection = {
  id: string;
  channel: Channel;
  externalAccountId: string;
  displayName: string;
  status: ConnectionStatus;
  lastError: string | null;
  connectedAt: string;
};

/* -------------------------------------------------------------------------- */
/*                                  Queries                                   */
/* -------------------------------------------------------------------------- */

export const workspaceQuery = queryOptions({
  queryKey: ['workspace'],
  queryFn: () => http.get<Workspace>('/workspace')
});
export const membersQuery = queryOptions({
  queryKey: ['members'],
  queryFn: () =>
    http.get<{ members: MemberItem[]; invitations: PendingInvitation[] }>(
      '/members'
    )
});
export const channelsQuery = queryOptions({
  queryKey: ['channels'],
  queryFn: () => http.get<ChannelConnection[]>('/channels')
});

/* -------------------------------------------------------------------------- */
/*                                 Mutations                                  */
/* -------------------------------------------------------------------------- */

export const settingsApi = {
  updateWorkspace: (
    body: Partial<
      Pick<
        Workspace,
        'name' | 'sector' | 'timezone' | 'website' | 'supportEmail'
      >
    >
  ) => http.patch<Workspace>('/workspace', body),
  invite: (body: { emails: string[]; role: AssignableRole }) =>
    http.post<{ sent: string[]; skipped: string[] }>(
      '/members/invitations',
      body
    ),
  revokeInvitation: (id: string) =>
    http.delete<void>(`/members/invitations/${id}`),
  updateMember: (
    id: string,
    body: { role?: AssignableRole; status?: 'ACTIVE' | 'SUSPENDED' }
  ) => http.patch<MemberItem>(`/members/${id}`, body),
  removeMember: (id: string) => http.delete<void>(`/members/${id}`),
  createWebChat: (displayName?: string) =>
    http.post<ChannelConnection>('/channels/web-chat', { displayName }),
  disconnect: (id: string) => http.delete<void>(`/channels/${id}`),
  metaAuthorize: (channel: Channel) =>
    http.get<{ url: string }>('/integrations/meta/authorize', {
      params: { channel }
    }),
  metaCallback: (body: { code: string; state: string }) =>
    http.post<unknown>('/integrations/meta/callback', body)
};
