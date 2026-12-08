/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { compare, hash } from 'bcryptjs';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import {
  ACCESS_TOKEN_TTL,
  REFRESH_TOKEN_TTL_DAYS,
} from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { addDays, sha256 } from 'src/utils/helpers/crypto.helper';
import type {
  AccessTokenPayload,
  ClientMeta,
  RefreshTokenPayload,
  RefreshUser,
} from 'src/utils/interfaces/auth-user.interface';
import type { WorkspaceSessionDto } from '../dto/responses/session.dto';
import { mapMembershipToSessionDto } from '../auth.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface IssuedSession {
  accessToken: string;
  refreshToken: string;
  deviceId?: string;
  session: WorkspaceSessionDto;
}

@Injectable()
export class SessionService {
  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private get rounds() {
    return this.config.getOrThrow<number>('auth.bcryptRounds');
  }

  /** Ouvre une session sur le premier espace actif de l'utilisateur (ou celui demandé). */
  async issue(userId: string, meta: ClientMeta, tenantId?: string): Promise<IssuedSession> {
    const membership = await this.db.membership.findFirst({
      where: {
        userId,
        ...(tenantId ? { tenantId } : {}),
        tenant: { status: { not: 'DEACTIVATED' } },
      },
      include: { tenant: true, user: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) throw new AppException(ERRORS.auth.noActiveWorkspace);
    if (membership.status === 'SUSPENDED') throw new AppException(ERRORS.auth.accountSuspended);
    if (membership.tenant.status === 'SUSPENDED')
      throw new AppException(ERRORS.auth.workspaceSuspended);

    const row = await this.db.refreshToken.create({
      data: {
        userId,
        tenantId: membership.tenantId,
        tokenHash: '',
        deviceId: meta.deviceId,
        ip: meta.ip,
        userAgent: meta.userAgent,
        expiresAt: addDays(new Date(), REFRESH_TOKEN_TTL_DAYS),
      },
    });
    const refreshPayload: RefreshTokenPayload = {
      sub: userId,
      tid: membership.tenantId,
      sid: row.id,
    };
    const refreshToken = await this.jwt.signAsync(refreshPayload, {
      secret: this.config.getOrThrow<string>('auth.jwtRefreshSecret'),
      expiresIn: `${REFRESH_TOKEN_TTL_DAYS}d`,
    });
    // bcrypt ne lit que 72 octets : on hache l'empreinte SHA-256 du JWT, pas le JWT lui-même.
    await this.db.refreshToken.update({
      where: { id: row.id },
      data: { tokenHash: await hash(sha256(refreshToken), this.rounds) },
    });
    await this.db.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });

    const accessPayload: AccessTokenPayload = {
      sub: userId,
      tid: membership.tenantId,
      mid: membership.id,
      role: membership.role,
    };
    const accessToken = await this.jwt.signAsync(accessPayload, {
      secret: this.config.getOrThrow<string>('auth.jwtAccessSecret'),
      expiresIn: ACCESS_TOKEN_TTL,
    });
    return {
      accessToken,
      refreshToken,
      deviceId: meta.deviceId,
      session: mapMembershipToSessionDto(membership),
    };
  }

  /** Un jeton déjà révoqué présenté à nouveau = vol probable : toutes les sessions de l'utilisateur sont fermées. */
  async validateRefreshToken(payload: RefreshTokenPayload, raw: string): Promise<RefreshUser> {
    const row = await this.db.refreshToken.findUnique({ where: { id: payload.sid } });
    if (!row || row.userId !== payload.sub) throw new AppException(ERRORS.auth.invalidRefreshToken);
    if (row.revokedAt) {
      await this.revokeAll(row.userId);
      throw new AppException(ERRORS.auth.invalidRefreshToken);
    }
    if (row.expiresAt < new Date() || !(await compare(sha256(raw), row.tokenHash))) {
      throw new AppException(ERRORS.auth.invalidRefreshToken);
    }
    return { userId: row.userId, tenantId: row.tenantId, refreshTokenId: row.id };
  }

  /** Rotation : l'ancien refresh token est révoqué à chaque usage. */
  async rotate(user: RefreshUser, meta: ClientMeta): Promise<IssuedSession> {
    const row = await this.db.refreshToken.update({
      where: { id: user.refreshTokenId },
      data: { revokedAt: new Date() },
    });
    return this.issue(
      user.userId,
      { ...meta, deviceId: row.deviceId ?? meta.deviceId },
      user.tenantId,
    );
  }

  async revoke(refreshTokenId: string) {
    await this.db.refreshToken.updateMany({
      where: { id: refreshTokenId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async revokeAll(userId: string) {
    await this.db.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  }

  async session(membershipId: string): Promise<WorkspaceSessionDto> {
    const m = await this.db.membership.findUniqueOrThrow({
      where: { id: membershipId },
      include: { tenant: true, user: true },
    });
    return mapMembershipToSessionDto(m);
  }
}
