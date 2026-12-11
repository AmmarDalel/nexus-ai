/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import {
  ACCESS_TOKEN_TTL_SECONDS,
  JWT_AUDIENCE,
  JWT_ISSUER,
} from 'src/utils/constants/auth.constant';
import type {
  PlatformAccessTokenPayload,
  VerifiedToken,
  WorkspaceAccessTokenPayload,
} from 'src/utils/interfaces/auth.interface';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

type Realm = keyof typeof JWT_AUDIENCE;

/** Short-lived access tokens (HS256), one secret and one audience per realm. */
@Injectable()
export class AccessTokenService {
  private readonly secrets: Record<Realm, string>;

  constructor(
    private readonly jwt: JwtService,
    config: ConfigService,
  ) {
    this.secrets = {
      WORKSPACE: config.getOrThrow<string>('auth.workspaceAccessSecret'),
      PLATFORM: config.getOrThrow<string>('auth.platformAccessSecret'),
    };
  }

  signWorkspace(payload: WorkspaceAccessTokenPayload): Promise<string> {
    return this.sign('WORKSPACE', { ...payload });
  }

  signPlatform(payload: PlatformAccessTokenPayload): Promise<string> {
    return this.sign('PLATFORM', { ...payload });
  }

  verifyWorkspace(token: string): Promise<VerifiedToken<WorkspaceAccessTokenPayload> | null> {
    return this.verify<WorkspaceAccessTokenPayload>('WORKSPACE', token);
  }

  verifyPlatform(token: string): Promise<VerifiedToken<PlatformAccessTokenPayload> | null> {
    return this.verify<PlatformAccessTokenPayload>('PLATFORM', token);
  }

  private sign(realm: Realm, payload: Record<string, string>): Promise<string> {
    return this.jwt.signAsync(payload, {
      secret: this.secrets[realm],
      algorithm: 'HS256',
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE[realm],
      expiresIn: ACCESS_TOKEN_TTL_SECONDS,
    });
  }

  /** Null for any invalid token (signature, expiry, issuer, audience, algorithm). */
  private async verify<T extends object>(
    realm: Realm,
    token: string,
  ): Promise<VerifiedToken<T> | null> {
    try {
      return await this.jwt.verifyAsync<VerifiedToken<T>>(token, {
        secret: this.secrets[realm],
        algorithms: ['HS256'],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE[realm],
      });
    } catch {
      return null;
    }
  }
}
