/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AccessTokenPayload, AuthUser } from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                  Strategy                                  */
/* -------------------------------------------------------------------------- */

/** Vérifie l'access token puis l'état du membre, de l'utilisateur et de l'espace à chaque requête. */
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    config: ConfigService,
    private readonly db: DatabaseService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('auth.jwtAccessSecret'),
    });
  }

  async validate(payload: AccessTokenPayload): Promise<AuthUser> {
    const m = await this.db.membership.findUnique({
      where: { id: payload.mid },
      include: {
        user: { select: { email: true, passwordChangedAt: true } },
        tenant: { select: { status: true } },
      },
    });
    if (!m || m.userId !== payload.sub) throw new AppException(ERRORS.auth.authRequired);
    if (m.status === 'SUSPENDED') throw new AppException(ERRORS.auth.accountSuspended);
    if (m.tenant.status === 'SUSPENDED' || m.tenant.status === 'DEACTIVATED')
      throw new AppException(ERRORS.auth.workspaceSuspended);
    // Jeton émis avant un changement de mot de passe : refusé.
    if (
      m.user.passwordChangedAt &&
      payload.iat &&
      payload.iat * 1000 < m.user.passwordChangedAt.getTime()
    ) {
      throw new AppException(ERRORS.auth.authRequired);
    }
    return {
      userId: m.userId,
      tenantId: m.tenantId,
      membershipId: m.id,
      role: m.role,
      email: m.user.email,
    };
  }
}
