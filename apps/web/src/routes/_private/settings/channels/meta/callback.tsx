/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { requirePermission } from '@shared/helpers/permission.helper';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

const searchParamsSchema = z.object({
  code: z.string().catch(''),
  state: z.string().catch('')
});

export const Route = createFileRoute(
  '/_private/settings/channels/meta/callback'
)({
  validateSearch: searchParamsSchema,
  beforeLoad: ({ context }) =>
    requirePermission(context.session, ['channels:manage'])
});
