/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare } from 'bcryptjs';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { PLATFORM_TOKEN_TTL } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { getDummyHash } from 'src/utils/helpers/auth.helper';
import { maskEmail } from 'src/utils/helpers/crypto.helper';
import type { PlatformTokenPayload } from 'src/utils/interfaces/auth-user.interface';
import type {
  PlatformAuthenticatedResponseDto,
  PlatformSessionDto,
} from '../dto/responses/session.dto';
import { OneTimeTokenService } from './one-time-token.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Console Nexus AI : mot de passe puis code envoyé par email, à chaque connexion. */
@Injectable()
export class PlatformAuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly tokens: OneTimeTokenService,
    private readonly mail: MailService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  async signIn(email: string, password: string) {
    const admin = await this.db.platformAdmin.findUnique({ where: { email: email.toLowerCase() } });
    const ok = await compare(
      password,
      admin?.passwordHash ?? getDummyHash(this.config.getOrThrow<number>('auth.bcryptRounds')),
    );
    if (!admin || !ok) throw new AppException(ERRORS.auth.wrongCredentials);
    const code = await this.tokens.issueCode('PLATFORM_LOGIN', admin.id);
    await this.mail.send(admin.email, 'platform-code', { name: admin.name, code });
    return { status: 'CODE_SENT' as const, maskedEmail: maskEmail(admin.email) };
  }

  async verifyCode(
    email: string,
    code: string,
    ip?: string,
  ): Promise<PlatformAuthenticatedResponseDto> {
    const admin = await this.db.platformAdmin.findUnique({ where: { email: email.toLowerCase() } });
    if (!admin) throw new AppException(ERRORS.auth.invalidCode);
    await this.tokens.consumeCode('PLATFORM_LOGIN', admin.id, code);
    await this.db.platformAdmin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });
    await this.audit.log({
      actorType: 'PLATFORM_ADMIN',
      actorId: admin.id,
      action: 'platform.signed_in',
      ip,
    });

    const payload: PlatformTokenPayload = { sub: admin.id, typ: 'platform' };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: this.config.getOrThrow<string>('auth.platformJwtSecret'),
      expiresIn: PLATFORM_TOKEN_TTL,
    });
    return {
      accessToken,
      session: { admin: { id: admin.id, email: admin.email, name: admin.name, avatarUrl: null } },
    };
  }

  async me(adminId: string): Promise<PlatformSessionDto> {
    const a = await this.db.platformAdmin.findUniqueOrThrow({ where: { id: adminId } });
    return { admin: { id: a.id, email: a.email, name: a.name, avatarUrl: null } };
  }
}
