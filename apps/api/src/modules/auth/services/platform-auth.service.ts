/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import { ONE_TIME_TOKEN_TTL_MINUTES } from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { ClientMeta, PlatformAuth } from 'src/utils/interfaces/auth.interface';
import { mapPlatformAdminToProfileResponseDto } from '../auth.mapper';
import type { SignInRequestDto } from '../dto/requests/sign-in.dto';
import type { VerifyPlatformCodeRequestDto } from '../dto/requests/verify-platform-code.dto';
import type { PlatformAdminProfileResponseDto } from '../dto/responses/platform-admin-profile.dto';
import type { PlatformSignInChallengeResponseDto } from '../dto/responses/platform-sign-in-challenge.dto';
import type { SignedInPlatformResponseDto } from '../dto/responses/signed-in-platform.dto';
import { AccessTokenService } from './access-token.service';
import { OneTimeTokenService } from './one-time-token.service';
import { PasswordService } from './password.service';
import type { OpenedSession } from './refresh-session.manager';
import { PlatformSessionService } from './platform-session.service';
import { SignInLimiterService } from './sign-in-limiter.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface IssuedPlatformSignIn {
  body: SignedInPlatformResponseDto;
  refresh: OpenedSession;
}

/** Nexus AI team sign-in: password, then a single-use code sent by email (two factors). */
@Injectable()
export class PlatformAuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly passwords: PasswordService,
    private readonly codes: OneTimeTokenService,
    private readonly limiter: SignInLimiterService,
    private readonly tokens: AccessTokenService,
    private readonly sessions: PlatformSessionService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
  ) {}

  /** Step 1: checks the password and emails a code bound to the returned challenge. */
  async signIn(
    dto: SignInRequestDto,
    client: ClientMeta,
  ): Promise<PlatformSignInChallengeResponseDto> {
    await this.limiter.assertAllowed('platform', dto.email);
    const admin = await this.db.platformAdmin.findUnique({ where: { email: dto.email } });
    const account = admin?.isActive ? admin : null;

    if (!(await this.passwords.verify(account?.passwordHash, dto.password))) {
      if (await this.limiter.recordFailure('platform', dto.email)) {
        await this.audit.record({
          action: AUDIT_ACTIONS.PLATFORM_SIGN_IN_LOCKED,
          actorType: 'PLATFORM_ADMIN',
          actorId: account?.id,
          client,
        });
      }
      throw new AppException(ERRORS.auth.invalidCredentials);
    }

    const { challengeId, code } = await this.codes.issueCode('PLATFORM_SIGN_IN', {
      platformAdminId: account!.id,
    });
    await this.mail.send(account!.email, 'platformSignInCode', {
      locale: 'fr',
      name: account!.name,
      code,
      at: new Date().toISOString(),
      ip: client.ip,
      userAgent: client.userAgent,
    });
    return { challengeId, expiresIn: ONE_TIME_TOKEN_TTL_MINUTES.PLATFORM_SIGN_IN * 60 };
  }

  /** Step 2: the emailed code opens the session. */
  async verifyCode(
    dto: VerifyPlatformCodeRequestDto,
    client: ClientMeta,
  ): Promise<IssuedPlatformSignIn> {
    const { platformAdminId } = await this.codes.consumeCode(
      'PLATFORM_SIGN_IN',
      dto.challengeId,
      dto.code,
    );
    const admin = platformAdminId
      ? await this.db.platformAdmin.findUnique({ where: { id: platformAdminId } })
      : null;
    if (!admin?.isActive) throw new AppException(ERRORS.auth.invalidOrExpiredCode);

    await this.limiter.reset('platform', admin.email);
    const refresh = await this.sessions.open(admin.id, client);
    await this.db.platformAdmin.update({
      where: { id: admin.id },
      data: { lastLoginAt: new Date() },
    });
    await this.audit.record({
      action: AUDIT_ACTIONS.PLATFORM_SIGN_IN,
      actorType: 'PLATFORM_ADMIN',
      actorId: admin.id,
      client,
    });
    return { body: await this.signedIn(admin, refresh.familyId), refresh };
  }

  async refresh(
    refreshToken: string | undefined,
    client: ClientMeta,
  ): Promise<IssuedPlatformSignIn> {
    const refresh = await this.sessions.rotate(refreshToken, client);
    const admin = await this.db.platformAdmin.findUnique({ where: { id: refresh.ownerId } });
    if (!admin?.isActive) {
      await this.sessions.revokeFamily(refresh.familyId);
      throw new AppException(ERRORS.auth.sessionExpired);
    }
    return { body: await this.signedIn(admin, refresh.familyId), refresh };
  }

  async me(auth: PlatformAuth): Promise<PlatformAdminProfileResponseDto> {
    const admin = await this.db.platformAdmin.findUniqueOrThrow({
      where: { id: auth.platformAdminId },
    });
    return mapPlatformAdminToProfileResponseDto(admin);
  }

  private async signedIn(
    admin: { id: string; name: string; email: string },
    familyId: string,
  ): Promise<SignedInPlatformResponseDto> {
    return {
      accessToken: await this.tokens.signPlatform({ sub: admin.id, sid: familyId }),
      admin: mapPlatformAdminToProfileResponseDto(admin),
    };
  }
}
