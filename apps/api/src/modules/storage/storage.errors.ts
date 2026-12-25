/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { MappableError } from 'src/common/exceptions/mappable-error';
import { ERRORS } from 'src/utils/constants/errors.constant';

/* -------------------------------------------------------------------------- */
/*                                Typed errors                                */
/* -------------------------------------------------------------------------- */

export class StorageUnavailableError extends Error implements MappableError {
  readonly retryAfterSeconds = 5;

  constructor(
    readonly key: string,
    options?: { cause?: unknown },
  ) {
    super(`Storage provider unavailable for: ${key}`, options);
    this.name = 'StorageUnavailableError';
  }

  toErrorDefinition() {
    return ERRORS.storage.storageUnavailable;
  }
}
