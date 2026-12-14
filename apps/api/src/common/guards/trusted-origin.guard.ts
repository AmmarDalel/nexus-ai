/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CSRF_HEADER, CSRF_HEADER_VALUE } from '@nexus/shared';
import type { Request } from 'express';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/**
 * CSRF barrier for routes authenticated by a cookie (refresh, sign-out): the custom header cannot be
 * sent cross-site without a CORS preflight, and the Origin, when present, must be one of our apps.
 */
@Injectable()
export class TrustedOriginGuard implements CanActivate {
  private readonly origins: ReadonlySet<string>;

  constructor(config: ConfigService) {
    this.origins = new Set(config.getOrThrow<string[]>('app.corsOrigins'));
  }

  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<Request>();
    const origin = req.get('origin');
    const trusted =
      req.get(CSRF_HEADER) === CSRF_HEADER_VALUE && (!origin || this.origins.has(origin));
    if (!trusted) throw new AppException(ERRORS.auth.invalidOrigin);
    return true;
  }
}
