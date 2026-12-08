import { buildPaginatedResponse, parsePagination } from './pagination.helper';

describe('pagination.helper', () => {
  it('clamps page and limit', () => {
    expect(parsePagination({ page: 0, limit: 500 })).toEqual({ page: 1, limit: 100, skip: 0 });
    expect(parsePagination({ page: 3, limit: 20 })).toEqual({ page: 3, limit: 20, skip: 40 });
  });

  it('computes pageInfo', () => {
    const r = buildPaginatedResponse(['a', 'b'], 42, 1, 10);
    expect(r.pageInfo).toEqual({
      currentPage: 1,
      totalCount: 42,
      totalPages: 5,
      hasNextPage: true,
      hasPreviousPage: false,
    });
  });
});
