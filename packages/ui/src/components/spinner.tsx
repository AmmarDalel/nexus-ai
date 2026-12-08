import * as React from 'react';
import { cn } from '../lib/utils';

/** Loading indicator. Pass a translated `aria-label` from the app. */
const Spinner = React.forwardRef<HTMLSpanElement, React.ComponentPropsWithoutRef<'span'>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      role="status"
      aria-label="Loading"
      className={cn(
        'inline-block size-4 animate-spin rounded-full border-2 border-current border-t-transparent',
        className,
      )}
      {...props}
    />
  ),
);
Spinner.displayName = 'Spinner';

export { Spinner };
