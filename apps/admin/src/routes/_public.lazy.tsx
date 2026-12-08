/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import PublicLayout from '@shared/components/layouts/public-layout';

/* -------------------------------------------------------------------------- */
/*                            Pathless Lazy Route                             */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/_public')({
  component: PublicLayout
});
