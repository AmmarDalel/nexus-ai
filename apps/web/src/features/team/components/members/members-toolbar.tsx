/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef, useState } from 'react';
import { LayoutGrid, List, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { WORKSPACE_ROLES } from '@nexus/shared';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  cn
} from '@shared/components/ui';
import { useDebounce } from '@shared/hooks/use-debounce';
import { useStore } from '@shared/store';
import type { TeamView } from '@shared/store/ui-slice';
import { TEAM_STATUS_FILTERS } from '../../constants';
import type { TeamSearch } from '../../helpers/team-search.helper';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MembersToolbarProps = {
  search: TeamSearch;
  onSearchChange: (patch: Partial<TeamSearch>) => void;
};

const VIEWS: { value: TeamView; icon: typeof List }[] = [
  { value: 'list', icon: List },
  { value: 'grid', icon: LayoutGrid }
];

export function MembersToolbar({
  search,
  onSearchChange
}: MembersToolbarProps) {
  const { t } = useTranslation();
  const view = useStore((s) => s.teamView);
  const setView = useStore((s) => s.setTeamView);

  // The field answers at once; the URL (and the request) follow once typing pauses.
  const [query, setQuery] = useState(search.q ?? '');
  const debounced = useDebounce(query.trim(), 300);
  const pushed = useRef(search.q ?? '');

  useEffect(() => {
    if (debounced === pushed.current) return;
    pushed.current = debounced;
    onSearchChange({ q: debounced || undefined });
    // Only a new debounced value triggers a change, not a new callback identity.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // Changed from outside (reset, back button): the field follows the URL. Values this field pushed
  // itself are ignored, so a late URL update never overwrites what is being typed.
  useEffect(() => {
    const next = search.q ?? '';
    if (next === pushed.current) return;
    pushed.current = next;
    setQuery(next);
  }, [search.q]);

  return (
    <div className="flex flex-wrap items-center gap-2.5 px-4 py-4 sm:px-[18px]">
      <label className="relative w-full sm:w-[330px]">
        <span className="sr-only">{t('team.filters.search')}</span>
        <Search
          aria-hidden
          className="pointer-events-none absolute start-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t('team.filters.search')}
          autoComplete="off"
          maxLength={100}
          className="h-[42px] w-full rounded-[12px] border border-transparent bg-muted/70 ps-10 pe-3.5 text-[13.5px] transition-[color,box-shadow,background-color] outline-none placeholder:text-muted-foreground focus-visible:border-primary focus-visible:bg-card focus-visible:ring-3 focus-visible:ring-primary/15"
        />
      </label>

      <FilterSelect
        label={t('team.filters.role')}
        allLabel={t('team.filters.allRoles')}
        value={search.role}
        options={WORKSPACE_ROLES.map((role) => ({
          value: role,
          label: t(`team.roles.${role}`)
        }))}
        onChange={(role) => onSearchChange({ role })}
      />

      <FilterSelect
        label={t('team.filters.status')}
        allLabel={t('team.filters.allStatuses')}
        value={search.status}
        options={TEAM_STATUS_FILTERS.map((status) => ({
          value: status,
          label: t(`team.status.${status}`)
        }))}
        onChange={(status) => onSearchChange({ status })}
      />

      <div
        role="group"
        aria-label={t('team.view.label')}
        className="ms-auto hidden h-[42px] gap-0.5 rounded-[12px] border bg-card p-[3px] sm:flex"
      >
        {VIEWS.map(({ value, icon: Icon }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            title={t(`team.view.${value}`)}
            aria-label={t(`team.view.${value}`)}
            onClick={() => setView(value)}
            className={cn(
              'grid size-[34px] cursor-pointer place-items-center rounded-[9px] text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50',
              view === value &&
                'bg-primary text-primary-foreground shadow-[0_4px_10px_-4px_color-mix(in_srgb,var(--primary)_70%,transparent)] hover:text-primary-foreground'
            )}
          >
            <Icon aria-hidden className="size-4" />
          </button>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                Filter select                               */
/* -------------------------------------------------------------------------- */

/** Stands for "no filter": a list item cannot have an empty value. */
const ALL = '__all__';

type FilterSelectProps<T extends string> = {
  label: string;
  /** Shown when no filter is set, and first in the list. */
  allLabel: string;
  value: T | undefined;
  options: readonly { value: T; label: string }[];
  onChange: (value: T | undefined) => void;
};

/** One filter of the list; "all" clears it. */
function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange
}: FilterSelectProps<T>) {
  return (
    <Select
      value={value ?? ALL}
      onValueChange={(next) => onChange(next === ALL ? undefined : (next as T))}
    >
      <SelectTrigger
        aria-label={label}
        className="w-full sm:w-auto sm:min-w-[150px]"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={ALL}>{allLabel}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
