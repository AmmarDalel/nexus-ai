import { createLazyFileRoute } from '@tanstack/react-router';
import TeamMembersPage from '@features/team/pages/team-members';

export const Route = createLazyFileRoute('/_dashboard/team/_sections/')({
  component: TeamMembersPage
});
