/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpException } from '@nestjs/common';
import type { ErrorDefinition } from 'src/utils/constants/errors.constant';

/* -------------------------------------------------------------------------- */
/*                                 Exception                                  */
/* -------------------------------------------------------------------------- */

/**
 * The only exception thrown by business code:
 *   throw new AppException(ERRORS.storage.storageObjectNotFound);
 *   throw new AppException(ERRORS.storage.storageUnavailable, 'optional detail');
 *   throw new AppException(ERRORS.auth.tooManyAttempts, undefined, { retryAfterSeconds: 60 });
 */
export class AppException extends HttpException {
  /** Sent as the Retry-After header (429, 503). */
  readonly retryAfterSeconds?: number;

  constructor(error: ErrorDefinition, detail?: string, options?: { retryAfterSeconds?: number }) {
    super(
      { status: error.status, code: error.code, message: detail ?? error.message },
      error.status,
    );
    this.retryAfterSeconds = options?.retryAfterSeconds;
  }
}
