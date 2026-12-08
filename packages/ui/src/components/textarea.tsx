import * as React from 'react';
import { cn } from '../lib/utils';

const Textarea = React.forwardRef<HTMLTextAreaElement, React.ComponentPropsWithoutRef<'textarea'>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      data-slot="textarea"
      className={cn(
        'min-h-24 w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm leading-relaxed outline-none transition-[color,box-shadow] placeholder:text-muted-foreground',
        'focus-visible:border-primary focus-visible:ring-3 focus-visible:ring-primary/15',
        'aria-invalid:border-destructive aria-invalid:ring-destructive/20 disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

export { Textarea };
