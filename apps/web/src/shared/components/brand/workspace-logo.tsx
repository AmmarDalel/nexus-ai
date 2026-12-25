/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { cn, initials } from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type WorkspaceLogoProps = {
  name: string;
  logoUrl: string | null;
  className?: string;
};

/**
 * The company logo, or its initials on the accent colour. Decorative: the name is always written
 * next to it, so it is hidden from screen readers.
 * An image that fails to load (deleted asset, CDN outage) falls back to the initials instead of a
 * broken-image icon; a new URL gets a fresh attempt.
 */
export function WorkspaceLogo({
  name,
  logoUrl,
  className
}: WorkspaceLogoProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const src = logoUrl !== failedUrl ? logoUrl : null;

  return (
    <span
      aria-hidden
      className={cn(
        'grid size-11 shrink-0 place-items-center overflow-hidden rounded-[12px] bg-primary text-[15px] font-bold text-primary-foreground select-none',
        src && 'bg-card ring-1 ring-border',
        className
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          decoding="async"
          onError={() => setFailedUrl(src)}
          className="size-full object-contain"
          draggable={false}
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}
