/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { requirePermission } from '@shared/helpers/permission.helper';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

export const Route = createFileRoute('/_private/contacts/')({
  beforeLoad: ({ context }) =>
    requirePermission(context.session, [
      'contacts:manage',
      'conversations:read:all',
      'conversations:read:team'
    ])
});
