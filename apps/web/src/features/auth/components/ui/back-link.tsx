/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft } from 'lucide-react';
import { AUTH_ROUTES } from '@shared/constants/routes';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const backClass = cn(
  '-mb-1 inline-flex cursor-pointer items-center gap-1.5 justify-self-start rounded-md text-[13.5px] font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50'
);

const Arrow = () => (
  <ArrowLeft aria-hidden className="size-4 rtl:-scale-x-100" />
);

/** "← Back to sign in" above a heading; a button when it steps back inside a flow. */
export function BackLink({
  children,
  onClick
}: {
  children: ReactNode;
  onClick?: () => void;
}) {
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={backClass}>
        <Arrow />
        {children}
      </button>
    );
  }
  return (
    <Link to={AUTH_ROUTES.signIn} className={backClass}>
      <Arrow />
      {children}
    </Link>
  );
}
