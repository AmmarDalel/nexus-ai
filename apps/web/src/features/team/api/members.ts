/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  keepPreviousData,
  queryOptions,
  useQuery
} from '@tanstack/react-query';
import type {
  MemberActivityItem,
  MembersSummary,
  Paginated,
  WorkspaceMemberItem,
  WorkspaceRole
} from '@nexus/shared';
import { http } from '@lib/api-client';
import { WORKSPACE_MEMBER_ENDPOINTS as ENDPOINTS } from '@shared/constants/api-endpoints';
import { TEAM_PAGE_SIZE } from '../constants';
import { teamKeys, type MemberListParams } from './query-keys';
import { useTeamMutation, type TeamMutationConfig } from './use-team-mutation';

/* -------------------------------------------------------------------------- */
/*                                   Queries                                  */
/* -------------------------------------------------------------------------- */

export const getMembers = ({
  limit = TEAM_PAGE_SIZE,
  ...params
}: MemberListParams) =>
  http.get<Paginated<WorkspaceMemberItem>>(ENDPOINTS.list, {
    params: { ...params, limit }
  });

export const membersQueryOptions = (params: MemberListParams) =>
  queryOptions({
    queryKey: teamKeys.memberList(params),
    queryFn: () => getMembers(params),
    // Typing in the search box or changing page keeps the current rows until the next ones arrive.
    placeholderData: keepPreviousData
  });

export const useMembers = (params: MemberListParams, enabled = true) =>
  useQuery({ ...membersQueryOptions(params), enabled });

export const getMembersSummary = () =>
  http.get<MembersSummary>(ENDPOINTS.summary);

export const useMembersSummary = () =>
  useQuery({ queryKey: teamKeys.summary(), queryFn: getMembersSummary });

export const getMember = (memberId: string) =>
  http.get<WorkspaceMemberItem>(ENDPOINTS.detail(memberId));

export const memberQueryOptions = (memberId: string) =>
  queryOptions({
    queryKey: teamKeys.member(memberId),
    queryFn: () => getMember(memberId)
  });

export const useMember = (memberId: string) =>
  useQuery(memberQueryOptions(memberId));

/** A few members matching a filter, for the avatars and names of the summary cards. */
export const useMembersPreview = (
  filter: Omit<MemberListParams, 'page' | 'limit'>,
  limit: number
) =>
  useQuery({
    queryKey: teamKeys.memberList({ ...filter, page: 1, limit }),
    queryFn: () => getMembers({ ...filter, page: 1, limit })
  });

export const getMemberActivity = (memberId: string) =>
  http.get<MemberActivityItem[]>(ENDPOINTS.activity(memberId));

export const useMemberActivity = (memberId: string, enabled = true) =>
  useQuery({
    queryKey: teamKeys.memberActivity(memberId),
    queryFn: () => getMemberActivity(memberId),
    enabled
  });

/* -------------------------------------------------------------------------- */
/*                                  Mutations                                 */
/* -------------------------------------------------------------------------- */

type MemberRef = { memberId: string };

export const changeMemberRole = ({
  memberId,
  role
}: MemberRef & { role: WorkspaceRole }) =>
  http.patch<WorkspaceMemberItem>(ENDPOINTS.role(memberId), { role });

export const suspendMember = ({ memberId }: MemberRef) =>
  http.post<WorkspaceMemberItem>(ENDPOINTS.suspend(memberId));

export const reactivateMember = ({ memberId }: MemberRef) =>
  http.post<WorkspaceMemberItem>(ENDPOINTS.reactivate(memberId));

export const removeMember = ({ memberId }: MemberRef) =>
  http.delete<null>(ENDPOINTS.remove(memberId));

export const useChangeMemberRoleMutation = (
  config?: TeamMutationConfig<
    WorkspaceMemberItem,
    MemberRef & { role: WorkspaceRole }
  >
) => useTeamMutation(changeMemberRole, config);

export const useSuspendMemberMutation = (
  config?: TeamMutationConfig<WorkspaceMemberItem, MemberRef>
) => useTeamMutation(suspendMember, config);

export const useReactivateMemberMutation = (
  config?: TeamMutationConfig<WorkspaceMemberItem, MemberRef>
) => useTeamMutation(reactivateMember, config);

export const useRemoveMemberMutation = (
  config?: TeamMutationConfig<null, MemberRef>
) => useTeamMutation(removeMember, config);
