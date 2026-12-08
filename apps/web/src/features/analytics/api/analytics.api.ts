/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { queryOptions } from '@tanstack/react-query';
import type { AnalyticsOverview } from '@nexus/shared';
import { http } from '@lib/api-client';

/* -------------------------------------------------------------------------- */
/*                                    API                                     */
/* -------------------------------------------------------------------------- */

export const analyticsQuery = (days: number) =>
  queryOptions({
    queryKey: ['analytics', 'overview', days],
    queryFn: () => {
      const from = new Date(Date.now() - days * 86_400_000).toISOString();
      return http.get<AnalyticsOverview>('/analytics/overview', {
        params: { from }
      });
    }
  });
