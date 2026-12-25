import { createLazyFileRoute } from '@tanstack/react-router';
import WorkspacePlanPage from '@features/workspace/pages/workspace-plan';

export const Route = createLazyFileRoute('/_dashboard/team/_sections/plan')({
  component: WorkspacePlanPage
});
