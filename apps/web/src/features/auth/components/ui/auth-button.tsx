/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ComponentPropsWithoutRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Spinner } from '@shared/components/ui';
import { cn } from '@lib/utils';
import {
  authButtonClass,
  type ButtonShape,
  type ButtonVariant
} from './styles';

/* -------------------------------------------------------------------------- */
/*                                 Components                                 */
/* -------------------------------------------------------------------------- */

/** Trailing arrow that slides on hover (mirrored in RTL). */
export const ButtonArrow = ({ hidden }: { hidden?: boolean }) => (
  <ArrowRight
    aria-hidden
    className={cn(
      'absolute end-5 size-5 transition-transform duration-200 group-hover/btn:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover/btn:-translate-x-[3px]',
      hidden && 'opacity-0'
    )}
  />
);

type AuthButtonProps = ComponentPropsWithoutRef<'button'> & {
  loading?: boolean;
  arrow?: boolean;
  variant?: ButtonVariant;
  shape?: ButtonShape;
};

/** Full-width action; while loading, the label stays in place (no layout shift) behind a spinner. */
export function AuthButton({
  loading = false,
  arrow = true,
  variant = 'primary',
  shape = 'rounded',
  type = 'submit',
  disabled,
  className,
  children,
  ...props
}: AuthButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        authButtonClass({ variant, shape, className }),
        loading ? 'disabled:cursor-wait' : 'disabled:opacity-55'
      )}
      {...props}
    >
      <span
        className={cn(
          'inline-flex items-center gap-2.5',
          loading && 'opacity-0'
        )}
      >
        {children}
      </span>
      {arrow && variant === 'primary' && <ButtonArrow hidden={loading} />}
      {loading && <Spinner aria-hidden className="absolute size-[18px]" />}
    </button>
  );
}
