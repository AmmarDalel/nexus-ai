import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../components/button';

type PaginationProps = {
  page: number;
  totalPages: number;
  totalCount?: number;
  onChange: (page: number) => void;
  labels?: { previous: string; next: string; page: (page: number, total: number) => string };
};

const DEFAULT_LABELS = {
  previous: 'Précédent',
  next: 'Suivant',
  page: (p: number, t: number) => `Page ${p} sur ${t}`,
};

function Pagination({ page, totalPages, onChange, labels = DEFAULT_LABELS }: PaginationProps) {
  if (totalPages <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-3 pt-2">
      <span className="text-xs text-muted-foreground tabular-nums">
        {labels.page(page, totalPages)}
      </span>
      <div className="flex gap-2">
        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
          <ChevronLeft className="rtl:rotate-180" /> {labels.previous}
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={page >= totalPages}
          onClick={() => onChange(page + 1)}
        >
          {labels.next} <ChevronRight className="rtl:rotate-180" />
        </Button>
      </div>
    </nav>
  );
}

export { Pagination };
