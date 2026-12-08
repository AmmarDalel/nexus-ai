/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { Channels } from '@features/settings/pages/channels/channels';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_private/settings/channels/')({
  pendingComponent: Loading,
  component: Channels
});
