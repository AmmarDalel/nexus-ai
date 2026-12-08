/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type {
  Paginated,
  Plan,
  PlatformOverview,
  PlatformWorkspaceItem,
  TenantStatus
} from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type PlatformWorkspaceDetail = PlatformWorkspaceItem & {
  suspendReason: string | null;
  trialEndsAt: string | null;
  channels: number;
  conversations30d: number;
  aiCostMicros30d: number;
};

export type AiProvider = {
  provider: string;
  enabled: boolean;
  defaultModel: string;
  fallback: string | null;
  hasApiKey: boolean;
  updatedAt: string;
};

export type AiUsageRow = {
  day: string;
  provider: string;
  model: string;
  calls: number;
  inputTokens: number;
  outputTokens: number;
  costMicros: number;
  errors: number;
};

export type AuditLog = {
  id: string;
  tenantId: string | null;
  actorType: string;
  actorId: string | null;
  action: string;
  target: string | null;
  metadata: unknown;
  createdAt: string;
};

export type WorkspacesFilters = {
  page: number;
  search?: string;
  status?: TenantStatus;
  plan?: Plan;
};

/* -------------------------------------------------------------------------- */
/*                                  Queries                                   */
/* -------------------------------------------------------------------------- */

export const overviewQuery = queryOptions({
  queryKey: ['platform', 'overview'],
  queryFn: () => http.get<PlatformOverview>('/platform/analytics/overview')
});

export const workspacesQuery = (f: WorkspacesFilters) =>
  queryOptions({
    queryKey: ['platform', 'workspaces', f],
    queryFn: () =>
      http.get<Paginated<PlatformWorkspaceItem>>('/platform/workspaces', {
        params: { limit: 20, ...f, search: f.search || undefined }
      }),
    placeholderData: keepPreviousData
  });

export const workspaceQuery = (id: string) =>
  queryOptions({
    queryKey: ['platform', 'workspace', id],
    queryFn: () =>
      http.get<PlatformWorkspaceDetail>(`/platform/workspaces/${id}`)
  });

export const providersQuery = queryOptions({
  queryKey: ['platform', 'ai-providers'],
  queryFn: () => http.get<AiProvider[]>('/platform/ai-providers')
});

export const aiUsageQuery = (days: number) =>
  queryOptions({
    queryKey: ['platform', 'ai-usage', days],
    queryFn: () =>
      http.get<AiUsageRow[]>('/platform/analytics/ai-usage', {
        params: { from: new Date(Date.now() - days * 86_400_000).toISOString() }
      })
  });

export const auditQuery = (f: { page: number; action?: string }) =>
  queryOptions({
    queryKey: ['platform', 'audit', f],
    queryFn: () =>
      http.get<Paginated<AuditLog>>('/platform/audit-logs', {
        params: { limit: 25, page: f.page, action: f.action || undefined }
      }),
    placeholderData: keepPreviousData
  });

/* -------------------------------------------------------------------------- */
/*                                 Mutations                                  */
/* -------------------------------------------------------------------------- */

export const platformApi = {
  createWorkspace: (body: {
    name: string;
    slug: string;
    ownerEmail: string;
    plan: Plan;
    trialDays: number;
    sendInvitation?: boolean;
  }) => http.post<PlatformWorkspaceDetail>('/platform/workspaces', body),
  changePlan: (id: string, plan: Plan) =>
    http.patch<PlatformWorkspaceDetail>(`/platform/workspaces/${id}/plan`, {
      plan
    }),
  suspend: (id: string, body: { reason: string; notifyOwner?: boolean }) =>
    http.post<PlatformWorkspaceDetail>(
      `/platform/workspaces/${id}/suspend`,
      body
    ),
  reactivate: (id: string) =>
    http.post<PlatformWorkspaceDetail>(`/platform/workspaces/${id}/reactivate`),
  deactivate: (id: string, body: { reason: string; confirmSlug: string }) =>
    http.post<PlatformWorkspaceDetail>(
      `/platform/workspaces/${id}/deactivate`,
      body
    ),
  exceptionalAccess: (
    id: string,
    body: { ticketRef: string; justification: string; durationMinutes: number }
  ) =>
    http.post<unknown>(`/platform/workspaces/${id}/exceptional-access`, body),
  updateProvider: (
    provider: string,
    body: {
      enabled?: boolean;
      defaultModel?: string;
      fallback?: string;
      apiKey?: string;
    }
  ) => http.patch<AiProvider>(`/platform/ai-providers/${provider}`, body)
};
