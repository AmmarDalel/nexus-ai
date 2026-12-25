import { createLazyFileRoute } from '@tanstack/react-router';
import WorkspaceSettingsPage from '@features/workspace/pages/workspace-settings';

export const Route = createLazyFileRoute(
  '/_dashboard/team/_sections/workspace'
)({
  component: WorkspaceSettingsPage
});
