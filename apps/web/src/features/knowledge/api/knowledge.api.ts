/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import type { Paginated } from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type DocumentStatus = 'PENDING' | 'PROCESSING' | 'READY' | 'FAILED';

export type KnowledgeDocument = {
  id: string;
  title: string;
  sourceType: 'URL' | 'TEXT' | 'FILE';
  sourceUrl: string | null;
  status: DocumentStatus;
  error: string | null;
  chunkCount: number;
  createdAt: string;
};

export type SearchResult = {
  documentId: string;
  title: string;
  content: string;
  score: number;
};

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const documentsQuery = (page: number) =>
  queryOptions({
    queryKey: ['knowledge', 'documents', page],
    queryFn: () =>
      http.get<Paginated<KnowledgeDocument>>('/knowledge/documents', {
        params: { page, limit: 20 }
      }),
    // Tant qu'un document est en cours d'indexation, on rafraîchit la liste.
    refetchInterval: (q) =>
      q.state.data?.nodes.some(
        (d) => d.status === 'PENDING' || d.status === 'PROCESSING'
      )
        ? 3000
        : false
  });

export const knowledgeApi = {
  create: (body: {
    sourceType: 'URL' | 'TEXT';
    title: string;
    url?: string;
    content?: string;
  }) => http.post<KnowledgeDocument>('/knowledge/documents', body),
  remove: (id: string) => http.delete<void>(`/knowledge/documents/${id}`),
  search: (question: string) =>
    http.post<SearchResult[]>('/knowledge/search', { question })
};
