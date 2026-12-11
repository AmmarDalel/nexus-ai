/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ReactNode } from 'react';
import { EllipsisVertical } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  Skeleton,
  cn
} from '@shared/components/ui';
import {
  statCardClass,
  statCardInteractiveClass,
  statCardSelectedClass,
  statGridClass,
  teamMenuContentClass
} from './styles';

/* -------------------------------------------------------------------------- */
/*                                   Panel                                    */
/* -------------------------------------------------------------------------- */

/** Figures side by side, each on its own card. */
export function StatPanel({
  label,
  className,
  children
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section aria-label={label} className={cn(statGridClass, className)}>
      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/*                                    Cell                                    */
/* -------------------------------------------------------------------------- */

type StatCellProps = {
  label: string;
  /** Color of the dot before the label, e.g. "bg-emerald-500". */
  dot?: string;
  value: ReactNode;
  /** Context after the value: "sur 7". */
  suffix?: ReactNode;
  loading?: boolean;
  /** The list below is filtered by this figure. */
  filtered?: boolean;
  /**
   * Stretched button or link making the whole card clickable: `statCoverClass`, and
   * `data-stat-cover` so the card shows its pressed state.
   */
  cover?: ReactNode;
  /** Items of the "⋮" menu. */
  menu?: ReactNode;
  footer?: ReactNode;
};

/** One card of a StatPanel: label, value, an optional footer and a menu of shortcuts. */
export function StatCell({
  label,
  dot,
  value,
  suffix,
  loading,
  filtered,
  cover,
  menu,
  footer
}: StatCellProps) {
  const { t } = useTranslation();

  return (
    <div
      className={cn(
        statCardClass,
        cover && statCardInteractiveClass,
        filtered && statCardSelectedClass
      )}
    >
      {cover}

      <p className="flex min-w-0 items-center gap-2 pe-[34px] text-[13px] font-medium">
        {dot && (
          <span
            aria-hidden
            className={cn('size-2 shrink-0 rounded-full', dot)}
          />
        )}
        <span className="truncate">{label}</span>
        {filtered && (
          <span className="inline-flex h-5 shrink-0 items-center rounded-[6px] bg-[color-mix(in_srgb,var(--primary)_14%,var(--card))] px-[7px] text-[11.5px] font-semibold text-[color-mix(in_srgb,var(--primary)_80%,var(--foreground))]">
            {t('team.stats.filtered')}
          </span>
        )}
      </p>

      <div className="mt-3 flex items-baseline">
        {loading ? (
          <Skeleton className="h-[34px] w-16" />
        ) : (
          <>
            <span className="text-[30px] leading-[34px] font-semibold tracking-[-1.05px] tabular-nums">
              {value}
            </span>
            {suffix && (
              <span className="ms-1.5 text-[13.5px] font-medium text-muted-foreground">
                {suffix}
              </span>
            )}
          </>
        )}
      </div>

      {footer && <div className="mt-auto pt-[18px]">{footer}</div>}

      {menu && (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger
            aria-label={t('team.stats.menu', { label })}
            className={cn(
              'absolute end-3.5 top-3.5 z-10 grid size-[26px] cursor-pointer place-items-center rounded-[8px] text-muted-foreground transition-[color,background-color,opacity] outline-none hover:bg-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=open]:bg-muted data-[state=open]:text-foreground',
              // With a mouse, the menu shows on the card being pointed at; touch screens always show it.
              'pointer-fine:opacity-0 pointer-fine:group-hover/stat:opacity-100 pointer-fine:group-focus-within/stat:opacity-100 pointer-fine:data-[state=open]:opacity-100'
            )}
          >
            <EllipsisVertical aria-hidden className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className={teamMenuContentClass}>
            {menu}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                   Footer                                   */
/* -------------------------------------------------------------------------- */

/** Footer naming one person (avatar, name, context) with an action on the end. */
export function StatPerson({
  avatar,
  name,
  detail,
  action
}: {
  avatar: ReactNode;
  name: string;
  detail: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2.5">
      {avatar}
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate text-[13px] font-[550]">
          <bdi>{name}</bdi>
        </span>
        <span className="truncate text-[12.5px] text-muted-foreground">
          {detail}
        </span>
      </span>
      {action}
    </div>
  );
}
