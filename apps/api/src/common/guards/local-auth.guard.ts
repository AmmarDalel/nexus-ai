/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/** Connexion email / mot de passe. */
@Injectable()
export class LocalAuthGuard extends AuthGuard('local') {
  override handleRequest<T>(err: unknown, user: T): T {
    if (err instanceof AppException) throw err;
    if (err || !user) throw new AppException(ERRORS.auth.wrongCredentials);
    return user;
  }
}
