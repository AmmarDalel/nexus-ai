/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { cn } from '@shared/components/ui';
import { MemberAvatar } from '@shared/components/member/member-avatar';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type AvatarStackProps = {
  people: readonly { id: string; name: string }[];
  /** People beyond those shown, counted in a last "+N" disc. */
  extra?: number;
  /** Size and text of each disc, e.g. "size-6 text-[9.5px]". */
  itemClassName?: string;
  className?: string;
};

/** Overlapping avatars of a group; the names stay readable to screen readers. */
export function AvatarStack({
  people,
  extra = 0,
  itemClassName = 'size-6 text-[9.5px]',
  className
}: AvatarStackProps) {
  if (!people.length) return null;
  return (
    <ul className={cn('flex items-center', className)}>
      {people.map((person) => (
        <li
          key={person.id}
          title={person.name}
          className="-ms-[3px] rounded-full ring-2 ring-[color:var(--stat-surface,var(--card))] first:ms-0"
        >
          <span className="sr-only">{person.name}</span>
          <span aria-hidden className="flex">
            <MemberAvatar
              id={person.id}
              name={person.name}
              tone="tinted"
              className={itemClassName}
            />
          </span>
        </li>
      ))}
      {extra > 0 && (
        <li
          className={cn(
            '-ms-[3px] grid place-items-center rounded-full bg-muted font-semibold text-muted-foreground ring-2 ring-[color:var(--stat-surface,var(--card))]',
            itemClassName
          )}
        >
          +{extra}
        </li>
      )}
    </ul>
  );
}
