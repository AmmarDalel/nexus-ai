/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type AuthScreenProps = {
  children: ReactNode;
  /** `wide` for centered confirmation screens. */
  width?: 'default' | 'wide';
  align?: 'start' | 'center';
  className?: string;
};

/** One auth screen: a column whose blocks rise in one after the other. */
export function AuthScreen({
  children,
  width = 'default',
  align = 'start',
  className
}: AuthScreenProps) {
  return (
    <div
      className={cn(
        'auth-stagger grid w-full gap-[22px]',
        width === 'wide' ? 'max-w-[480px]' : 'max-w-[400px]',
        align === 'center' && 'text-center',
        className
      )}
    >
      {children}
    </div>
  );
}
