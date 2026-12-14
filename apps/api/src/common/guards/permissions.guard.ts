/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { canAll, type Permission } from '@nexus/shared';
import type { Request } from 'express';
import { PERMISSIONS_KEY } from 'src/common/decorators/require-permissions.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/** Global, runs after the AuthGuard: applies the permission matrix to annotated routes. */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    if (context.getType() !== 'http') return true;
    const required = this.reflector.getAllAndOverride<Permission[] | undefined>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const auth = context.switchToHttp().getRequest<Request>().auth;
    const role = auth?.realm === 'workspace' ? auth.role : null;
    if (!canAll(role, required)) throw new AppException(ERRORS.nest.accessDenied);
    return true;
  }
}
