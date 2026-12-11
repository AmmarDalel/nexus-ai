import * as React from 'react';
import { cn } from '../lib/utils';

type CheckboxProps = Omit<React.ComponentPropsWithoutRef<'input'>, 'type'> & {
  /** Some, not all, of a group are checked (the "select all" box of a list). */
  indeterminate?: boolean;
};

/** Mark drawn for each state; the box itself stays a native, keyboard-ready checkbox. */
const CHECK =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m4 8.5 2.5 2.5L12 5.5'/%3E%3C/svg%3E\")";
const DASH =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='none' stroke='white' stroke-width='2.2' stroke-linecap='round'%3E%3Cpath d='M4.5 8h7'/%3E%3C/svg%3E\")";

/** Native checkbox, styled: 16px box, filled with the primary color once checked. */
const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, indeterminate = false, style, ...props }, forwardedRef) => {
    const ref = React.useRef<HTMLInputElement>(null);
    React.useImperativeHandle(forwardedRef, () => ref.current!);

    // `indeterminate` only exists as a DOM property, never as an attribute.
    React.useEffect(() => {
      if (ref.current) ref.current.indeterminate = indeterminate;
    }, [indeterminate]);

    return (
      <input
        ref={ref}
        type="checkbox"
        data-slot="checkbox"
        aria-checked={indeterminate ? 'mixed' : undefined}
        style={{ '--check': CHECK, '--dash': DASH, ...style } as React.CSSProperties}
        className={cn(
          'peer grid size-4 shrink-0 cursor-pointer appearance-none place-content-center rounded-[5px] border border-muted-foreground/55 bg-card bg-center bg-no-repeat transition-colors outline-none',
          'hover:border-muted-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
          'checked:border-primary checked:bg-primary checked:[background-image:var(--check)]',
          'indeterminate:border-primary indeterminate:bg-primary indeterminate:[background-image:var(--dash)]',
          'disabled:cursor-not-allowed disabled:opacity-40',
          className,
        )}
        {...props}
      />
    );
  },
);
Checkbox.displayName = 'Checkbox';

export { Checkbox };
