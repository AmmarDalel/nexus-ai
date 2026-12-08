/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { canAll, type Permission } from '@nexus/shared';
import type { Request } from 'express';
import { PERMISSIONS_KEY } from 'src/common/decorators/permissions.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/** Global (après JwtAuthGuard) : applique la matrice des permissions à chaque route annotée. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[] | undefined>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;
    const user = context.switchToHttp().getRequest<Request>().user as AuthUser | undefined;
    if (!canAll(user?.role, required)) throw new AppException(ERRORS.nest.accessDenied);
    return true;
  }
}
