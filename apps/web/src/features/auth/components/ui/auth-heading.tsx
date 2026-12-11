/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type Tone = 'neutral' | 'success' | 'warning';

const ICON_TONES: Record<Tone, string> = {
  neutral: 'border-input bg-card text-foreground',
  success: 'border-success/25 bg-success/[0.08] text-success',
  warning: 'border-warning/25 bg-warning/[0.08] text-warning'
};

type AuthHeadingProps = {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small accent line above the title (e.g. "Last step"). */
  eyebrow?: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  align?: 'start' | 'center';
};

/** Page title of an auth screen: the only <h1> of the page. */
export function AuthHeading({
  title,
  subtitle,
  eyebrow,
  icon: Icon,
  tone = 'neutral',
  align = 'start'
}: AuthHeadingProps) {
  return (
    <>
      {Icon && (
        <span
          aria-hidden
          className={cn(
            'grid size-11 place-items-center rounded-xl border shadow-xs',
            ICON_TONES[tone],
            align === 'center' && 'justify-self-center'
          )}
        >
          <Icon className="size-5" />
        </span>
      )}
      <header
        className={cn(
          'grid gap-1.5',
          align === 'center' && 'justify-items-center text-center'
        )}
      >
        {eyebrow && (
          <p className="text-[13px] font-medium text-primary">{eyebrow}</p>
        )}
        <h1 className="text-[clamp(26px,2.1vw,32px)] leading-tight font-semibold tracking-[-0.025em] text-balance">
          {title}
        </h1>
        {subtitle && (
          <p
            className={cn(
              'text-[15px] leading-relaxed text-pretty text-muted-foreground [&_b]:font-semibold [&_b]:text-foreground',
              align === 'center' && 'max-w-[40ch] text-balance'
            )}
          >
            {subtitle}
          </p>
        )}
      </header>
    </>
  );
}
