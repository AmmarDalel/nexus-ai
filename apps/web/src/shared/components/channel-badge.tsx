import { CHANNEL_META, type Channel } from '@nexus/shared';
import { cn } from '@lib/utils';

/** Pastille de couleur + nom du canal. */
export function ChannelBadge({
  channel,
  className,
  compact
}: {
  channel: Channel;
  className?: string;
  compact?: boolean;
}) {
  const meta = CHANNEL_META[channel];
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 text-xs text-muted-foreground',
        className
      )}
    >
      <span
        className="size-2 shrink-0 rounded-full"
        style={{ backgroundColor: meta.color }}
        aria-hidden
      />
      {!compact && meta.label}
    </span>
  );
}
