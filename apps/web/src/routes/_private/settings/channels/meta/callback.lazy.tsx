/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { MetaCallback } from '@features/settings/pages/channels/meta-callback';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute(
  '/_private/settings/channels/meta/callback'
)({
  pendingComponent: Loading,
  component: MetaCallback
});
