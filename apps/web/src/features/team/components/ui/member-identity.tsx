/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { cn } from '@shared/components/ui';
import { MemberAvatar } from '@shared/components/member/member-avatar';
import { YouBadge } from './badges';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MemberIdentityProps = {
  /** Seed of the avatar color: the user id, or the invitation id. */
  seed: string;
  name: string;
  /** Second line: the address, or who sent the invitation. */
  detail: string;
  isSelf?: boolean;
  /** Renders the name, e.g. as a link to the member page. */
  renderName?: (name: string) => ReactNode;
  className?: string;
};

/** Avatar, name and address: how a person is shown across the team pages. */
export function MemberIdentity({
  seed,
  name,
  detail,
  isSelf,
  renderName,
  className
}: MemberIdentityProps) {
  return (
    <div className={cn('flex min-w-0 items-center gap-3.5', className)}>
      <MemberAvatar
        id={seed}
        name={name}
        tone="tinted"
        className="size-[38px] text-[12.5px]"
      />
      <span className="grid min-w-0">
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-[14px] font-semibold">
            {renderName ? renderName(name) : name}
          </span>
          {isSelf && <YouBadge />}
        </span>
        {/* bdi: an address keeps its own direction inside an Arabic layout. */}
        <span className="truncate text-[12px] text-muted-foreground">
          <bdi>{detail}</bdi>
        </span>
      </span>
    </div>
  );
}
