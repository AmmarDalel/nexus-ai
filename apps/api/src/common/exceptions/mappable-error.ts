/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ErrorDefinition } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                  Contract                                  */
/* -------------------------------------------------------------------------- */

/**
 * Typed infrastructure error (storage, AI provider…) that the global filter can translate
 * without knowing which module throws it (common/ never depends on modules/).
 */
export interface MappableError {
  toErrorDefinition(): ErrorDefinition;
  retryAfterSeconds?: number;
}

export function isMappableError(e: unknown): e is MappableError & Error {
  return (
    e instanceof Error && typeof (e as Partial<MappableError>).toErrorDefinition === 'function'
  );
}
