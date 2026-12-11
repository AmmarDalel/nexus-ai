/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@shared/components/ui';
import { pageItems } from '../../helpers/pagination.helper';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type TeamPaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
};

const itemClass =
  'grid size-[34px] cursor-pointer place-items-center rounded-full text-[13px] font-medium tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-default disabled:opacity-40';

export function TeamPagination({
  page,
  totalPages,
  onChange
}: TeamPaginationProps) {
  const { t } = useTranslation();

  return (
    <nav
      aria-label={t('team.pagination.label')}
      className="flex items-center gap-1.5"
    >
      <button
        type="button"
        className={cn(itemClass, 'border bg-card hover:bg-muted')}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        aria-label={t('team.pagination.previous')}
      >
        <ChevronLeft aria-hidden className="size-4 rtl:rotate-180" />
      </button>
      {pageItems(page, totalPages).map((item, index) =>
        item === 'gap' ? (
          <span
            key={`gap-${index}`}
            aria-hidden
            className="px-1 text-muted-foreground"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === page ? 'page' : undefined}
            aria-label={t('team.pagination.page', { page: item })}
            className={cn(
              itemClass,
              item === page
                ? 'bg-primary text-primary-foreground'
                : 'hover:bg-muted'
            )}
          >
            {item}
          </button>
        )
      )}
      <button
        type="button"
        className={cn(itemClass, 'border bg-card hover:bg-muted')}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        aria-label={t('team.pagination.next')}
      >
        <ChevronRight aria-hidden className="size-4 rtl:rotate-180" />
      </button>
    </nav>
  );
}
