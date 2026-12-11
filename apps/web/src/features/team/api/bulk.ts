/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { WorkspaceRole } from '@nexus/shared';
import type { TeamRow } from '../helpers/team-rows.helper';
import { resendInvitation, revokeInvitation } from './invitations';
import {
  changeMemberRole,
  reactivateMember,
  removeMember,
  suspendMember
} from './members';
import { useTeamMutation, type TeamMutationConfig } from './use-team-mutation';

/* -------------------------------------------------------------------------- */
/*                                 Operations                                 */
/* -------------------------------------------------------------------------- */

/** One action applied to several people: a selection, or every row of a summary card. */
export type BulkOperation =
  | { type: 'suspend' | 'reactivate' | 'remove' | 'resend' }
  | { type: 'changeRole'; role: WorkspaceRole };

export type BulkInput = { operation: BulkOperation; rows: readonly TeamRow[] };

export type BulkResult = {
  done: number;
  failed: { row: TeamRow; error: unknown }[];
};

/**
 * The rows an operation really changes. The others are left as they are: suspending a selection
 * skips who is already suspended, removing it revokes the invitations it contains.
 */
export function bulkTargets(
  operation: BulkOperation,
  rows: readonly TeamRow[]
): TeamRow[] {
  return rows.filter((row) => {
    if (row.kind === 'invitation')
      return operation.type === 'remove' || operation.type === 'resend';
    const { status, role } = row.member;
    switch (operation.type) {
      case 'suspend':
        return status === 'ACTIVE';
      case 'reactivate':
        return status === 'SUSPENDED';
      case 'changeRole':
        return role !== operation.role;
      case 'remove':
        return true;
      case 'resend':
        return false;
    }
  });
}

function runOne(operation: BulkOperation, row: TeamRow): Promise<unknown> {
  if (row.kind === 'invitation') {
    const ref = { invitationId: row.invitation.id };
    return operation.type === 'resend'
      ? resendInvitation(ref)
      : revokeInvitation(ref);
  }
  const ref = { memberId: row.member.id };
  switch (operation.type) {
    case 'suspend':
      return suspendMember(ref);
    case 'reactivate':
      return reactivateMember(ref);
    case 'remove':
      return removeMember(ref);
    case 'changeRole':
      return changeMemberRole({ ...ref, role: operation.role });
    case 'resend':
      return Promise.resolve();
  }
}

/**
 * One request per person, one after the other: each gets its own answer (a role that cannot be
 * managed, someone removed meanwhile) and the API rate limit is never hit in a burst.
 */
export async function runBulk({
  operation,
  rows
}: BulkInput): Promise<BulkResult> {
  const result: BulkResult = { done: 0, failed: [] };
  for (const row of bulkTargets(operation, rows)) {
    try {
      await runOne(operation, row);
      result.done += 1;
    } catch (error) {
      result.failed.push({ row, error });
    }
  }
  return result;
}

export const useBulkMutation = (
  config?: TeamMutationConfig<BulkResult, BulkInput>
) => useTeamMutation(runBulk, config);
