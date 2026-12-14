/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { AUTH_COOKIES } from 'src/utils/constants/auth.constant';
import { type AuthCookieRealm, authCookieOptions } from 'src/utils/helpers/auth-cookie.helper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Writes, reads and clears the refresh cookie of a realm. */
@Injectable()
export class AuthCookieService {
  private readonly settings: { globalPrefix: string; secure: boolean };

  constructor(config: ConfigService) {
    this.settings = {
      globalPrefix: config.getOrThrow<string>('app.globalPrefix'),
      secure: config.getOrThrow<boolean>('auth.secureCookies'),
    };
  }

  read(req: Request, realm: AuthCookieRealm): string | undefined {
    const value = (req.cookies as Record<string, unknown> | undefined)?.[AUTH_COOKIES[realm].name];
    return typeof value === 'string' && value ? value : undefined;
  }

  write(res: Response, realm: AuthCookieRealm, token: string, expires: Date): void {
    res.cookie(AUTH_COOKIES[realm].name, token, {
      ...authCookieOptions(realm, this.settings),
      expires,
    });
  }

  clear(res: Response, realm: AuthCookieRealm): void {
    res.clearCookie(AUTH_COOKIES[realm].name, authCookieOptions(realm, this.settings));
  }
}
