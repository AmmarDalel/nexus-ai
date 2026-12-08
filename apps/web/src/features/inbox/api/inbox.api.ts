/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import type {
  AiMode,
  ConversationListItem,
  ConversationStatus,
  MessageItem,
  Paginated,
  Priority
} from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type ConversationDetail = ConversationListItem & {
  summary: string | null;
  channelName: string;
  firstResponseAt: string | null;
  createdAt: string;
};

export type InboxMessage = MessageItem & { aiConfidence: number | null };

export type ConversationsFilters = {
  status?: ConversationStatus;
  search?: string;
  assignee?: string;
  limit?: number;
};

export type CopilotAction =
  'suggest' | 'summarize' | 'rephrase' | 'fix' | 'formal' | 'translate';

/* -------------------------------------------------------------------------- */
/*                                  Queries                                   */
/* -------------------------------------------------------------------------- */

export const inboxKeys = {
  all: ['conversations'] as const,
  list: (f: ConversationsFilters) => ['conversations', 'list', f] as const,
  detail: (id: string) => ['conversations', 'detail', id] as const,
  messages: (id: string) => ['conversations', 'messages', id] as const
};

export const conversationsQuery = (filters: ConversationsFilters) =>
  queryOptions({
    queryKey: inboxKeys.list(filters),
    queryFn: () =>
      http.get<Paginated<ConversationListItem>>('/conversations', {
        params: { limit: 30, ...filters, search: filters.search || undefined }
      })
  });

export const conversationQuery = (id: string) =>
  queryOptions({
    queryKey: inboxKeys.detail(id),
    queryFn: () => http.get<ConversationDetail>(`/conversations/${id}`)
  });

export const messagesQuery = (id: string) =>
  queryOptions({
    queryKey: inboxKeys.messages(id),
    queryFn: () => http.get<InboxMessage[]>(`/conversations/${id}/messages`)
  });

/* -------------------------------------------------------------------------- */
/*                                 Mutations                                  */
/* -------------------------------------------------------------------------- */

export const inboxApi = {
  update: (
    id: string,
    body: {
      status?: ConversationStatus;
      priority?: Priority;
      aiMode?: AiMode;
      assigneeId?: string | null;
    }
  ) => http.patch<ConversationDetail>(`/conversations/${id}`, body),
  send: (id: string, body: { body: string; isInternalNote?: boolean }) =>
    http.post<InboxMessage>(`/conversations/${id}/messages`, body),
  copilot: (
    id: string,
    body: { action: CopilotAction; text?: string; targetLanguage?: string }
  ) =>
    http.post<{ action: string; result: string; confidence: number | null }>(
      `/conversations/${id}/copilot`,
      body
    )
};
