/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PLATFORM_KEY } from 'src/common/decorators/platform-route.decorator';
import { IS_PUBLIC_KEY } from 'src/common/decorators/public.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/** Global : toute route exige un access token, sauf @Public() et @PlatformRoute(). */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  override canActivate(context: ExecutionContext) {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, targets)) return true;
    if (this.reflector.getAllAndOverride<boolean>(IS_PLATFORM_KEY, targets)) return true;
    return super.canActivate(context);
  }

  override handleRequest<T>(err: unknown, user: T): T {
    if (err instanceof AppException) throw err;
    if (err || !user) throw new AppException(ERRORS.auth.authRequired);
    return user;
  }
}
