/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                   Styles                                   */
/* -------------------------------------------------------------------------- */

export type ButtonVariant = 'primary' | 'outline';
export type ButtonShape = 'rounded' | 'pill';

/** Shared by <button> and router links that look like buttons. */
export const authButtonClass = ({
  variant = 'primary',
  shape = 'rounded',
  className
}: {
  variant?: ButtonVariant;
  shape?: ButtonShape;
  className?: string;
} = {}) =>
  cn(
    'group/btn relative inline-flex h-[46px] w-full cursor-pointer items-center justify-center gap-2.5 px-[18px] text-[15px] font-semibold transition-[background-color,border-color,transform] outline-none select-none active:translate-y-px focus-visible:ring-3 focus-visible:ring-ring/40 disabled:cursor-not-allowed [&_svg]:shrink-0',
    shape === 'pill' ? 'rounded-full' : 'rounded-xl',
    variant === 'primary'
      ? 'bg-primary text-primary-foreground shadow-[0_1px_2px_rgb(5_30_25/0.18),inset_0_1px_0_rgb(255_255_255/0.12)] hover:bg-primary/90'
      : 'border border-input bg-card font-medium text-foreground shadow-xs hover:border-foreground/25 hover:bg-muted',
    className
  );

/** Inline accent link (router links, external links and link-looking buttons). */
export const textLinkClass = (className?: string) =>
  cn(
    'cursor-pointer rounded-sm font-medium text-primary underline-offset-[3px] outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:text-muted-foreground disabled:no-underline',
    className
  );
