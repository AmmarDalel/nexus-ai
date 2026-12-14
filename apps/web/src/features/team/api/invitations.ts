/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useQuery } from '@tanstack/react-query';
import type { PendingInvitationItem, WorkspaceRole } from '@nexus/shared';
import { http } from '@lib/api-client';
import { WORKSPACE_INVITATION_ENDPOINTS as ENDPOINTS } from '@shared/constants/api-endpoints';
import { teamKeys } from './query-keys';
import { useTeamMutation, type TeamMutationConfig } from './use-team-mutation';

/* -------------------------------------------------------------------------- */
/*                                    Query                                   */
/* -------------------------------------------------------------------------- */

export const getInvitations = () =>
  http.get<PendingInvitationItem[]>(ENDPOINTS.list);

export const useInvitations = (enabled = true) =>
  useQuery({
    queryKey: teamKeys.invitations(),
    queryFn: getInvitations,
    enabled
  });

/* -------------------------------------------------------------------------- */
/*                                  Mutations                                 */
/* -------------------------------------------------------------------------- */

export type InviteMembersInput = { emails: string[]; role: WorkspaceRole };

export type InviteMembersResult = {
  sent: string[];
  failed: { email: string; error: unknown }[];
};

/**
 * The API invites one address per request. They are sent one after the other, so each address
 * gets its own answer (already a member, daily limit…) and the rate limit is never hit in a burst.
 */
export async function inviteMembers({
  emails,
  role
}: InviteMembersInput): Promise<InviteMembersResult> {
  const result: InviteMembersResult = { sent: [], failed: [] };
  for (const email of emails) {
    try {
      await http.post<PendingInvitationItem>(ENDPOINTS.create, { email, role });
      result.sent.push(email);
    } catch (error) {
      result.failed.push({ email, error });
    }
  }
  return result;
}

type InvitationRef = { invitationId: string };

export const resendInvitation = ({ invitationId }: InvitationRef) =>
  http.post<PendingInvitationItem>(ENDPOINTS.resend(invitationId));

export const revokeInvitation = ({ invitationId }: InvitationRef) =>
  http.delete<null>(ENDPOINTS.revoke(invitationId));

export const useInviteMembersMutation = (
  config?: TeamMutationConfig<InviteMembersResult, InviteMembersInput>
) => useTeamMutation(inviteMembers, config);

export const useResendInvitationMutation = (
  config?: TeamMutationConfig<PendingInvitationItem, InvitationRef>
) => useTeamMutation(resendInvitation, config);

export const useRevokeInvitationMutation = (
  config?: TeamMutationConfig<null, InvitationRef>
) => useTeamMutation(revokeInvitation, config);
