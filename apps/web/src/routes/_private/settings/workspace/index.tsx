/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { requirePermission } from '@shared/helpers/permission.helper';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute('/_private/settings/workspace/')({
  beforeLoad: ({ context }) =>
    requirePermission(context.session, ['workspace:manage'])
});
