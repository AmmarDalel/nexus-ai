import { createLazyFileRoute } from '@tanstack/react-router';
import TeamRolesPage from '@features/team/pages/team-roles';

export const Route = createLazyFileRoute('/_dashboard/team/_sections/roles')({
  component: TeamRolesPage
});
