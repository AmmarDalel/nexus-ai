import * as React from 'react';
import { cn } from '../lib/utils';
import { Skeleton } from '../components/skeleton';

type StatCardProps = {
  label: string;
  value: React.ReactNode;
  hint?: React.ReactNode;
  icon?: React.ReactNode;
  loading?: boolean;
  className?: string;
};

/** Indicateur clé : libellé, valeur et contexte. */
function StatCard({ label, value, hint, icon, loading, className }: StatCardProps) {
  return (
    <div className={cn('flex flex-col gap-3 rounded-2xl border bg-card p-5', className)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-medium text-muted-foreground">{label}</span>
        {icon && (
          <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground [&_svg]:size-4">
            {icon}
          </span>
        )}
      </div>
      {loading ? (
        <Skeleton className="h-8 w-24" />
      ) : (
        <div className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">
          {value}
        </div>
      )}
      {hint && <div className="text-xs text-muted-foreground">{hint}</div>}
    </div>
  );
}

export { StatCard };
