/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { MappableError } from 'src/common/exceptions/mappable-error';
import { ERRORS } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                               Erreurs typées                               */
/* -------------------------------------------------------------------------- */

export class StorageUnavailableError extends Error implements MappableError {
  readonly retryAfterSeconds = 5;

  constructor(
    readonly key: string,
    options?: { cause?: unknown },
  ) {
    super(`Storage provider throttled the request for: ${key}`, options);
    this.name = 'StorageUnavailableError';
  }

  toErrorDefinition() {
    return ERRORS.storage.storageUnavailable;
  }
}

export class StorageObjectNotFoundError extends Error implements MappableError {
  constructor(readonly key: string) {
    super(`Object not found: ${key}`);
    this.name = 'StorageObjectNotFoundError';
  }

  toErrorDefinition() {
    return ERRORS.storage.storageObjectNotFound;
  }
}
