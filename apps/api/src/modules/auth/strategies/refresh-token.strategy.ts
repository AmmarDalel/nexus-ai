/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import type { Request } from 'express';
import { Strategy } from 'passport-jwt';
import { AppException } from 'src/common/exceptions/app.exception';
import { REFRESH_TOKEN_COOKIE } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { RefreshTokenPayload, RefreshUser } from 'src/utils/interfaces/auth-user.interface';
import { SessionService } from '../services/session.service';

/* -------------------------------------------------------------------------- */
/*                                  Strategy                                  */
/* -------------------------------------------------------------------------- */

const fromCookie = (req: Request): string | null =>
  (req.cookies as Record<string, string> | undefined)?.[REFRESH_TOKEN_COOKIE] ?? null;

@Injectable()
export class RefreshTokenStrategy extends PassportStrategy(Strategy, 'refresh-token') {
  constructor(
    config: ConfigService,
    private readonly sessions: SessionService,
  ) {
    super({
      jwtFromRequest: fromCookie,
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('auth.jwtRefreshSecret'),
      passReqToCallback: true,
    });
  }

  async validate(req: Request, payload: RefreshTokenPayload): Promise<RefreshUser> {
    const raw = fromCookie(req);
    if (!raw) throw new AppException(ERRORS.auth.missingRefreshToken);
    return this.sessions.validateRefreshToken(payload, raw);
  }
}
