import { createFileRoute, redirect } from '@tanstack/react-router';
import { can } from '@nexus/shared';
import { APP_ROUTES } from '@shared/constants/routes';

/** Company settings: Owners and Admins only (the API refuses the others anyway). */
export const Route = createFileRoute('/_dashboard/team/_sections/workspace')({
  beforeLoad: ({ context }) => {
    if (!can(context.session.role, 'workspace:manage')) {
      throw redirect({ to: APP_ROUTES.team, replace: true });
    }
  }
});
