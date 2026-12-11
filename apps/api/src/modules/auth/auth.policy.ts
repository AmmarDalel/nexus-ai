/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { MemberStatus, WorkspaceStatus } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                   Policy                                   */
/* -------------------------------------------------------------------------- */

const OPEN_WORKSPACE_STATUSES: readonly WorkspaceStatus[] = ['TRIAL', 'ACTIVE'];

/** Same rule at sign-in, at refresh and on every request: suspended members or workspaces are out. */
export function assertWorkspaceAccess(member: {
  status: MemberStatus;
  workspace: { status: WorkspaceStatus; deletedAt: Date | null };
}): void {
  if (member.workspace.deletedAt || !OPEN_WORKSPACE_STATUSES.includes(member.workspace.status))
    throw new AppException(ERRORS.auth.workspaceSuspended);
  if (member.status !== 'ACTIVE') throw new AppException(ERRORS.auth.accountSuspended);
}
