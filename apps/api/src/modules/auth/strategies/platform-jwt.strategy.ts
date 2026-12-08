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
import type {
  PlatformAdminUser,
  PlatformTokenPayload,
} from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                  Strategy                                  */
/* -------------------------------------------------------------------------- */

@Injectable()
export class PlatformJwtStrategy extends PassportStrategy(Strategy, 'platform-jwt') {
  constructor(
    config: ConfigService,
    private readonly db: DatabaseService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('auth.platformJwtSecret'),
    });
  }

  async validate(payload: PlatformTokenPayload): Promise<PlatformAdminUser> {
    if (payload.typ !== 'platform') throw new AppException(ERRORS.auth.platformAuthRequired);
    const admin = await this.db.platformAdmin.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true },
    });
    if (!admin) throw new AppException(ERRORS.auth.platformAuthRequired);
    return { adminId: admin.id, email: admin.email };
  }
}
