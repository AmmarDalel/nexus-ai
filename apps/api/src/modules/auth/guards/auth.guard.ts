/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { type CanActivate, type ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AUTH_REALM_KEY, type AuthRealm } from 'src/common/decorators/auth.decorator';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { AccessTokenService } from '../services/access-token.service';
import { PlatformSessionService } from '../services/platform-session.service';
import { WorkspaceSessionService } from '../services/workspace-session.service';

/* -------------------------------------------------------------------------- */
/*                                   Guard                                    */
/* -------------------------------------------------------------------------- */

/**
 * Global guard, secure by default: every HTTP route requires a workspace access token unless it is
 * marked @Public() or @PlatformRoute(). Attaches the authenticated identity to `req.auth`.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly tokens: AccessTokenService,
    private readonly workspaceSessions: WorkspaceSessionService,
    private readonly platformSessions: PlatformSessionService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') return true;
    const realm =
      this.reflector.getAllAndOverride<AuthRealm | undefined>(AUTH_REALM_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) ?? 'workspace';
    if (realm === 'public') return true;

    const req = context.switchToHttp().getRequest<Request>();
    const token = bearerToken(req);
    if (!token) throw new AppException(ERRORS.nest.unauthorized);

    if (realm === 'platform') {
      const payload = await this.tokens.verifyPlatform(token);
      if (!payload) throw new AppException(ERRORS.nest.unauthorized);
      req.auth = await this.platformSessions.resolveAccess(payload);
    } else {
      const payload = await this.tokens.verifyWorkspace(token);
      if (!payload) throw new AppException(ERRORS.nest.unauthorized);
      req.auth = await this.workspaceSessions.resolveAccess(payload);
    }
    return true;
  }
}

function bearerToken(req: Request): string | null {
  const [scheme, token] = req.get('authorization')?.split(' ') ?? [];
  return scheme?.toLowerCase() === 'bearer' && token ? token : null;
}
