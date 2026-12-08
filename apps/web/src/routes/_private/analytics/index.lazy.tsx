/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { Analytics } from '@features/analytics/pages/analytics';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_private/analytics/')({
  pendingComponent: Loading,
  component: Analytics
});
