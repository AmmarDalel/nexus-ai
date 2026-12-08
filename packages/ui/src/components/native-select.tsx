import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';

/**
 * Styled native select: keyboard accessible and mobile friendly without extra JavaScript.
 * `className` styles the wrapper; the ref points to the <select> itself (forms, focus).
 */
const NativeSelect = React.forwardRef<HTMLSelectElement, React.ComponentPropsWithoutRef<'select'>>(
  ({ className, children, ...props }, ref) => (
    <div className={cn('relative', className)}>
      <select
        ref={ref}
        data-slot="native-select"
        className={cn(
          'h-11 w-full appearance-none rounded-xl border border-input bg-card ps-3.5 pe-9 text-sm outline-none transition-[color,box-shadow]',
          'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15 disabled:cursor-not-allowed disabled:opacity-50',
        )}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute end-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  ),
);
NativeSelect.displayName = 'NativeSelect';

export { NativeSelect };
