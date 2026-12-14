/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type FormAlertProps = {
  tone?: 'error' | 'info' | 'success';
  children: ReactNode;
  /** Optional follow-up action (e.g. "Resend the email"). */
  action?: ReactNode;
  className?: string;
};

const TONES = {
  error: 'border-destructive/25 bg-destructive/[0.07] text-destructive',
  info: 'border-primary/20 bg-primary/[0.07] text-foreground',
  success: 'border-success/25 bg-success/[0.08] text-foreground'
} as const;

/** Form-level message (API errors, notices), announced to screen readers. */
export function FormAlert({
  tone = 'error',
  children,
  action,
  className
}: FormAlertProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn(
        'grid gap-1.5 rounded-xl border px-3 py-2.5 text-[13px] leading-normal text-pretty',
        TONES[tone],
        className
      )}
    >
      <p>{children}</p>
      {action}
    </div>
  );
}
