/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ERRORS } from '@nexus/shared';
import { getApiErrorCode } from '@shared/helpers/error-message.helper';

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

/** The link is unusable (expired, already used, revoked or unknown). */
export const isDeadLinkError = (error: unknown) => {
  const code = getApiErrorCode(error);
  return (
    code === ERRORS.auth.invalidOrExpiredLink.code ||
    code === ERRORS.member.invitationNotFound.code
  );
};

export const hasErrorCode = (
  error: unknown,
  definition: { readonly code: number }
) => getApiErrorCode(error) === definition.code;
