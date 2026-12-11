/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { Request } from 'express';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { ClientMeta, PlatformAuth, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';

/* -------------------------------------------------------------------------- */
/*                                 Decorators                                 */
/* -------------------------------------------------------------------------- */

/** Authenticated workspace member. The workspace id always comes from here, never from the client. */
export const CurrentUser = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const auth = ctx.switchToHttp().getRequest<Request>().auth;
  if (auth?.realm !== 'workspace') throw new AppException(ERRORS.nest.unauthorized);
  return auth satisfies WorkspaceAuth;
});

/** Authenticated Nexus AI team member. */
export const CurrentPlatformAdmin = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const auth = ctx.switchToHttp().getRequest<Request>().auth;
  if (auth?.realm !== 'platform') throw new AppException(ERRORS.nest.unauthorized);
  return auth satisfies PlatformAuth;
});

/** IP (behind the trusted proxy) and user agent of the caller. */
export const CurrentClient = createParamDecorator((_: unknown, ctx: ExecutionContext) => {
  const req = ctx.getType() === 'http' ? ctx.switchToHttp().getRequest<Request>() : undefined;
  return {
    ip: req?.ip ?? null,
    userAgent: req?.get('user-agent')?.slice(0, 512) ?? null,
  } satisfies ClientMeta;
});
