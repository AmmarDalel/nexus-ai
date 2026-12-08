/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Loading from '@shared/components/loading';
import { WorkspaceDetail } from '@features/platform/pages/workspace-detail';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_private/workspaces/$workspaceId')({
  pendingComponent: Loading,
  component: WorkspaceDetail
});
