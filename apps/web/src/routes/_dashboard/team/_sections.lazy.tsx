import { createLazyFileRoute } from '@tanstack/react-router';
import { TeamLayout } from '@features/team/components/layout/team-layout';

export const Route = createLazyFileRoute('/_dashboard/team/_sections')({
  component: TeamLayout
});
