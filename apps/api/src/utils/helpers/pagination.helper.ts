/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { Paginated } from '@nexus/shared';
import type { PaginationRequestDto } from 'src/common/dto/pagination-query.dto';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

export function parsePagination(query: Pick<PaginationRequestDto, 'page' | 'limit'>) {
  const page = Math.max(1, query.page ?? 1);
  const limit = Math.min(100, Math.max(1, query.limit ?? 20));
  return { page, limit, skip: (page - 1) * limit };
}

export function buildPaginatedResponse<T>(
  nodes: T[],
  totalCount: number,
  page: number,
  limit: number,
): Paginated<T> {
  const totalPages = Math.max(1, Math.ceil(totalCount / limit));
  return {
    pageInfo: {
      currentPage: page,
      totalCount,
      totalPages,
      hasNextPage: page < totalPages,
      hasPreviousPage: page > 1,
    },
    nodes,
  };
}
