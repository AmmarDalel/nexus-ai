/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

const searchParamsSchema = z.object({
  email: z.string().catch(''),
  minutes: z.number().optional()
});

export const Route = createFileRoute('/_public/auth/check-email/')({
  validateSearch: searchParamsSchema
});
