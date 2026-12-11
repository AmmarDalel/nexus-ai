/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { CSSProperties } from 'react';
import {
  Avatar,
  AvatarFallback,
  avatarTone,
  cn,
  initials
} from '@shared/components/ui';

/* -------------------------------------------------------------------------- */
/*                                   Tones                                    */
/* -------------------------------------------------------------------------- */

/** Accents of the tinted avatars: initials in the color, on a 12 % wash of it. */
const ACCENTS = [
  '#0f766e',
  '#c2410c',
  '#1d6fd8',
  '#7c3aed',
  '#0e7490',
  '#b45309'
];

const accentOf = (seed: string) => {
  let hash = 0;
  for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return ACCENTS[hash % ACCENTS.length]!;
};

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MemberAvatarProps = {
  /** Stable seed of the color: the member's id. */
  id: string;
  name: string;
  /**
   * pastel: dark initials on a pastel color (the account menu).
   * tinted: initials in an accent color on a wash of it (lists of people).
   */
  tone?: 'pastel' | 'tinted';
  /** Shows the green presence dot. */
  online?: boolean;
  className?: string;
};

/** Initials on the member's own color, with an optional presence dot. */
export function MemberAvatar({
  id,
  name,
  tone = 'pastel',
  online = false,
  className
}: MemberAvatarProps) {
  const style: CSSProperties =
    tone === 'tinted'
      ? ({ '--accent-tone': accentOf(id) } as CSSProperties)
      : { backgroundColor: avatarTone(id) };

  return (
    <span className="relative inline-flex shrink-0">
      <Avatar className={cn('size-9 text-[0.8125rem]', className)}>
        <AvatarFallback
          style={style}
          className={cn(
            // The initials follow the text size given to the avatar.
            'text-[1em] font-semibold',
            tone === 'tinted'
              ? 'bg-[color-mix(in_srgb,var(--accent-tone)_12%,var(--card))] tracking-[0.01em] text-(color:--accent-tone) dark:bg-[color-mix(in_srgb,var(--accent-tone)_24%,var(--card))] dark:text-[color-mix(in_srgb,var(--accent-tone)_45%,white)]'
              : 'text-[#16171a]'
          )}
        >
          {initials(name)}
        </AvatarFallback>
      </Avatar>
      {online && (
        <span
          aria-hidden
          className="absolute end-0 bottom-0 size-3 rounded-full border-2 border-background bg-emerald-500"
        />
      )}
    </span>
  );
}
