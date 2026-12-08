/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import type { Paginated } from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type AppNotification = {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const notificationsQuery = queryOptions({
  queryKey: ['notifications'],
  queryFn: () =>
    http.get<Paginated<AppNotification>>('/notifications', {
      params: { limit: 15 }
    }),
  refetchInterval: 60_000
});

export const notificationsApi = {
  markRead: (id: string) => http.patch<void>(`/notifications/${id}/read`),
  markAllRead: () => http.post<void>('/notifications/read-all')
};
