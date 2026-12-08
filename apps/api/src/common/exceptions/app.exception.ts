/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { HttpException } from '@nestjs/common';
import type { ErrorDefinition } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                 Exception                                  */
/* -------------------------------------------------------------------------- */

/**
 * Seule exception levée par le code métier :
 *   throw new AppException(ERRORS.contact.contactNotFound);
 *   throw new AppException(ERRORS.channel.whatsappWindowClosed, 'détail optionnel');
 */
export class AppException extends HttpException {
  constructor(error: ErrorDefinition, detail?: string) {
    super(
      { status: error.status, code: error.code, message: detail ?? error.message },
      error.status,
    );
  }
}
