/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import logoDark from '@assets/brand/logo-dark.png';
import logoIcon from '@assets/brand/logo-icon.png';
import logoLight from '@assets/brand/logo-light.png';
import { APP_NAME } from '@shared/constants/brand';
import { cn } from '@lib/utils';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type AppLogoProps = {
  /** `full`: icon + name · `icon`: icon only (collapsed sidebar). */
  variant?: 'full' | 'icon';
  /** Hides the logo from screen readers when the product name is already written next to it. */
  decorative?: boolean;
  className?: string;
};

/** Nexus AI logo: the wordmark follows the theme (.dark class), without JavaScript. */
export function AppLogo({
  variant = 'full',
  decorative = false,
  className
}: AppLogoProps) {
  const alt = decorative ? '' : APP_NAME;

  if (variant === 'icon') {
    return (
      <img
        src={logoIcon}
        alt={alt}
        width={108}
        height={108}
        className={cn('size-8 shrink-0', className)}
      />
    );
  }

  return (
    <span className={cn('inline-flex shrink-0', className)}>
      <img
        src={logoLight}
        alt={alt}
        width={455}
        height={108}
        className="h-auto w-36 dark:hidden"
      />
      <img
        src={logoDark}
        alt={alt}
        width={448}
        height={108}
        className="hidden h-auto w-36 dark:block"
      />
    </span>
  );
}
