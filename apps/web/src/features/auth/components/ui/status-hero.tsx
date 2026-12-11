/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { LucideIcon } from 'lucide-react';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type StatusHeroProps = {
  icon: LucideIcon;
  /** `primary`: information sent · `warning`: expired link. */
  tone?: 'primary' | 'warning';
};

/** Large decorative icon opening a centered confirmation screen. */
export function StatusHero({ icon: Icon, tone = 'primary' }: StatusHeroProps) {
  return (
    <div
      aria-hidden
      className={cn(
        'auth-pop grid size-[84px] place-items-center justify-self-center',
        tone === 'primary'
          ? 'rounded-3xl bg-primary/[0.11] text-primary'
          : 'rounded-full bg-warning/15 text-warning ring-8 ring-warning/[0.07]'
      )}
    >
      <Icon className="size-10" strokeWidth={1.7} />
    </div>
  );
}
