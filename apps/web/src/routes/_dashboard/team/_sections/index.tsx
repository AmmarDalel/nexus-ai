import { createFileRoute } from '@tanstack/react-router';
import { teamSearchSchema } from '@features/team/helpers/team-search.helper';

export const Route = createFileRoute('/_dashboard/team/_sections/')({
  validateSearch: teamSearchSchema
});
