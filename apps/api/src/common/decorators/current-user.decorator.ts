/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import type {
  AuthUser,
  PlatformAdminUser,
  RefreshUser,
} from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                 Decorators                                 */
/* -------------------------------------------------------------------------- */

export const CurrentUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) => ctx.switchToHttp().getRequest<Request>().user as AuthUser,
);

export const CurrentPlatformAdmin = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<Request>().user as PlatformAdminUser,
);

export const CurrentRefreshUser = createParamDecorator(
  (_: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<Request>().user as RefreshUser,
);
