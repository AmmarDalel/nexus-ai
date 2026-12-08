/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpException } from '@nestjs/common';
import type { ErrorDefinition } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                 Exception                                  */
/* -------------------------------------------------------------------------- */

/**
 * The only exception thrown by business code:
 *   throw new AppException(ERRORS.storage.storageObjectNotFound);
 *   throw new AppException(ERRORS.storage.storageUnavailable, 'optional detail');
 */
export class AppException extends HttpException {
  constructor(error: ErrorDefinition, detail?: string) {
    super(
      { status: error.status, code: error.code, message: detail ?? error.message },
      error.status,
    );
  }
}
