/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { WorkspaceSettings } from '@features/settings/pages/workspace/workspace-settings';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_private/settings/workspace/')({
  pendingComponent: Loading,
  component: WorkspaceSettings
});
