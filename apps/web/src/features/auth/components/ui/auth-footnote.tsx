/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

/** Centered line under a form ("No account yet? Create a workspace"). */
export function AuthFootnote({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        'text-center text-sm leading-relaxed text-muted-foreground',
        className
      )}
    >
      {children}
    </p>
  );
}
