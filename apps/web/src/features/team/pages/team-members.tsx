/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useCallback } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { MembersPanel } from '../components/members/members-panel';
import { TeamStats } from '../components/members/team-stats';
import type { TeamSearch } from '../helpers/team-search.helper';
import { useTeamActions } from '../hooks/use-team-actions';
import { useTeamSelection } from '../hooks/use-team-selection';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_dashboard/team/_sections/');

export default function TeamMembersPage() {
  const search = route.useSearch();
  const navigate = route.useNavigate();

  // A selection belongs to the rows on screen: another filter or page starts a new one.
  const selection = useTeamSelection(
    JSON.stringify([search.q, search.role, search.status, search.page])
  );
  const actions = useTeamActions({
    onDone: (action) => action.type === 'bulk' && selection.clear()
  });

  /** A new filter starts from the first page; typing replaces the history entry. */
  const onSearchChange = useCallback(
    (patch: Partial<TeamSearch>) =>
      void navigate({
        search: (prev) => ({ ...prev, page: undefined, ...patch }),
        replace: 'q' in patch
      }),
    [navigate]
  );

  return (
    <div className="grid gap-5">
      <TeamStats
        status={search.status}
        onStatusChange={(status) => onSearchChange({ status })}
        actions={actions}
      />
      <MembersPanel
        search={search}
        onSearchChange={onSearchChange}
        actions={actions}
        selection={selection}
      />
      {actions.element}
    </div>
  );
}
