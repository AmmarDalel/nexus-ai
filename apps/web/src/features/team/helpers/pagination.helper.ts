/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

export type PageItem = number | 'gap';

/** First, last, and the pages around the current one: 1 … 4 5 6 … 12. */
export function pageItems(page: number, totalPages: number): PageItem[] {
  if (totalPages <= 7)
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= totalPages)
    .sort((a, b) => a - b);
  return sorted.flatMap<PageItem>((p, i) =>
    i > 0 && p - sorted[i - 1]! > 1 ? ['gap', p] : [p]
  );
}
