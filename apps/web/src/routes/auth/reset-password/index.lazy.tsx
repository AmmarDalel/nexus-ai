/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createLazyFileRoute } from '@tanstack/react-router';
import Page from '@features/auth/pages/reset-password';

/* -------------------------------------------------------------------------- */
/*                                 Lazy Route                                 */
/* -------------------------------------------------------------------------- */

export const Route = createLazyFileRoute('/auth/reset-password/')({
  component: Page
});
