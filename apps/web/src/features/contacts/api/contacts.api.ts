/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { keepPreviousData, queryOptions } from '@tanstack/react-query';
import type { Channel, Paginated } from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                   Types                                    */
/* -------------------------------------------------------------------------- */

export type ContactItem = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  tags: string[];
  identities: Array<{
    channel: Channel;
    externalId: string;
    handle: string | null;
  }>;
  conversations: number;
  updatedAt: string;
};

/* -------------------------------------------------------------------------- */
/*                                  Queries                                   */
/* -------------------------------------------------------------------------- */

export const contactsQuery = (params: { page: number; search?: string }) =>
  queryOptions({
    queryKey: ['contacts', params],
    queryFn: () =>
      http.get<Paginated<ContactItem>>('/contacts', {
        params: {
          page: params.page,
          limit: 20,
          search: params.search || undefined
        }
      }),
    placeholderData: keepPreviousData
  });
