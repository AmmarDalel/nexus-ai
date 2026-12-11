/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect } from 'react';
import { AlertCircle, SearchX } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { MemberStatus } from '@nexus/shared';
import { Button, EmptyState, Skeleton } from '@shared/components/ui';
import { useStore } from '@shared/store';
import { useInvitations } from '../../api/invitations';
import { useMembers } from '../../api/members';
import {
  buildTeamPage,
  filterInvitations,
  type TeamRow
} from '../../helpers/team-rows.helper';
import type { TeamSearch } from '../../helpers/team-search.helper';
import { useTeamAccess } from '../../hooks/use-team-access';
import type { TeamActions } from '../../hooks/use-team-actions';
import type { TeamSelection } from '../../hooks/use-team-selection';
import { MembersGrid } from './members-grid';
import { MembersTable } from './members-table';
import { MembersToolbar } from './members-toolbar';
import { SelectionBar } from './selection-bar';
import { TeamPagination } from './team-pagination';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

type MembersPanelProps = {
  search: TeamSearch;
  onSearchChange: (patch: Partial<TeamSearch>) => void;
  actions: TeamActions;
  selection: TeamSelection;
};

/**
 * Members and invitations in one list. Members are searched and paginated by the API;
 * invitations, few by nature, are filtered here and follow the members.
 */
export function MembersPanel({
  search,
  onSearchChange,
  actions,
  selection
}: MembersPanelProps) {
  const { t } = useTranslation();
  const access = useTeamAccess();
  const view = useStore((s) => s.teamView);
  const page = search.page ?? 1;

  const onlyInvitations = search.status === 'INVITED';
  const members = useMembers(
    {
      page,
      search: search.q,
      role: search.role,
      status: onlyInvitations
        ? undefined
        : (search.status as MemberStatus | undefined)
    },
    !onlyInvitations
  );
  const invitations = useInvitations();

  const isPending =
    (!onlyInvitations && members.isPending) || invitations.isPending;
  const isError = members.isError || invitations.isError;

  const result = buildTeamPage({
    page,
    members: onlyInvitations ? [] : (members.data?.nodes ?? []),
    memberCount: onlyInvitations ? 0 : (members.data?.pageInfo.totalCount ?? 0),
    invitations: filterInvitations(invitations.data ?? [], search)
  });

  // A page that no longer exists (last member removed, narrower filter): go to the last one.
  useEffect(() => {
    if (!isPending && page > result.totalPages)
      onSearchChange({
        page: result.totalPages > 1 ? result.totalPages : undefined
      });
  }, [isPending, page, result.totalPages, onSearchChange]);

  const hasFilters = !!(search.q || search.role || search.status);

  /** Rows the signed-in member may act on: the others cannot be checked. */
  const selectable = (row: TeamRow) =>
    row.kind === 'member'
      ? access.canManage(row.member.role, row.member.userId)
      : access.canManage(row.invitation.role);
  const selected = view === 'list' ? selection.pick(result.rows) : [];

  return (
    <section
      aria-label={t('team.sections.members')}
      className="overflow-hidden rounded-[18px] border bg-card shadow-[0_1px_2px_rgb(9_20_17/0.03),0_10px_30px_-24px_rgb(9_50_44/0.3)]"
    >
      <MembersToolbar search={search} onSearchChange={onSearchChange} />

      {selected.length > 0 && (
        <SelectionBar
          rows={selected}
          access={access}
          actions={actions}
          onClear={selection.clear}
        />
      )}

      {isError ? (
        <div className="p-[18px] pt-0">
          <EmptyState
            icon={<AlertCircle />}
            title={t('team.loadError.title')}
            description={t('team.loadError.description')}
            action={
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  void members.refetch();
                  void invitations.refetch();
                }}
              >
                {t('common.retry')}
              </Button>
            }
          />
        </div>
      ) : isPending ? (
        <div className="grid gap-3 p-[18px] pt-1" aria-busy="true">
          <span className="sr-only">{t('app.loading')}</span>
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-[52px] w-full rounded-xl" />
          ))}
        </div>
      ) : result.rows.length === 0 ? (
        <div className="p-[18px] pt-0">
          <EmptyState
            icon={<SearchX />}
            title={t('team.empty.title')}
            description={hasFilters ? t('team.empty.description') : undefined}
            action={
              hasFilters && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onSearchChange({
                      q: undefined,
                      role: undefined,
                      status: undefined
                    })
                  }
                >
                  {t('team.filters.reset')}
                </Button>
              )
            }
          />
        </div>
      ) : view === 'grid' ? (
        <MembersGrid rows={result.rows} access={access} actions={actions} />
      ) : (
        <MembersTable
          rows={result.rows}
          access={access}
          actions={actions}
          selection={selection}
          selectable={selectable}
        />
      )}

      {result.total > 0 && !isError && (
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t px-[18px] py-3.5">
          <p className="text-[13px]" aria-live="polite">
            {t('team.pagination.range', {
              from: result.from,
              to: result.to,
              count: result.total
            })}
          </p>
          <TeamPagination
            page={page}
            totalPages={result.totalPages}
            onChange={(next) =>
              onSearchChange({ page: next > 1 ? next : undefined })
            }
          />
        </footer>
      )}
    </section>
  );
}
