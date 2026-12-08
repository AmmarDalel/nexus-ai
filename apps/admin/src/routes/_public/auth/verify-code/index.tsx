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
  masked: z.string().optional(),
  callbackUrl: z.string().optional()
});

export const Route = createFileRoute('/_public/auth/verify-code/')({
  validateSearch: searchParamsSchema
});
