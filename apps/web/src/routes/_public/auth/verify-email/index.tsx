/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

const searchParamsSchema = z.object({
  email: z.string(),
  masked: z.string().optional()
});

export const Route = createFileRoute('/_public/auth/verify-email/')({
  validateSearch: searchParamsSchema
});
