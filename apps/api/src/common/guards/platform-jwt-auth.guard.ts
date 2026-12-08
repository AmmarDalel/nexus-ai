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

/** Console Nexus AI (secret distinct). */
@Injectable()
export class PlatformJwtAuthGuard extends AuthGuard('platform-jwt') {
  override handleRequest<T>(err: unknown, user: T): T {
    if (err instanceof AppException) throw err;
    if (err || !user) throw new AppException(ERRORS.auth.platformAuthRequired);
    return user;
  }
}
