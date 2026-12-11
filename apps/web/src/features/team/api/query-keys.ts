/* -------------------------------------------------------------------------- */
/*                                 Query keys                                 */
/* -------------------------------------------------------------------------- */

import type { MemberStatus, WorkspaceRole } from '@nexus/shared';

export type MemberListParams = {
  page: number;
  search?: string;
  role?: WorkspaceRole;
  status?: MemberStatus;
  /** Rows per page; the list uses TEAM_PAGE_SIZE, previews ask for a few. */
  limit?: number;
};

/** Every team query lives under ['team']: one invalidation refreshes the whole page. */
export const teamKeys = {
  all: ['team'] as const,
  memberLists: () => [...teamKeys.all, 'members', 'list'] as const,
  memberList: (params: MemberListParams) =>
    [...teamKeys.memberLists(), params] as const,
  member: (memberId: string) =>
    [...teamKeys.all, 'members', 'detail', memberId] as const,
  memberActivity: (memberId: string) =>
    [...teamKeys.member(memberId), 'activity'] as const,
  summary: () => [...teamKeys.all, 'summary'] as const,
  invitations: () => [...teamKeys.all, 'invitations'] as const
};
