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

/** Refresh via le cookie httpOnly refresh_token. */
@Injectable()
export class RefreshTokenGuard extends AuthGuard('refresh-token') {
  override handleRequest<T>(err: unknown, user: T): T {
    if (err instanceof AppException) throw err;
    if (err || !user) throw new AppException(ERRORS.auth.invalidRefreshToken);
    return user;
  }
}
