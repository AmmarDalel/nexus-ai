/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

/* -------------------------------------------------------------------------- */
/*                                   Route                                    */
/* -------------------------------------------------------------------------- */

const searchParamsSchema = z.object({
  callbackUrl: z.string().optional()
});

export const Route = createFileRoute('/_public/auth/')({
  validateSearch: searchParamsSchema
});
