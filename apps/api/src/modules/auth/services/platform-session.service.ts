/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import { PLATFORM_REFRESH_SESSION_TTL_HOURS } from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type {
  ClientMeta,
  PlatformAccessTokenPayload,
  PlatformAuth,
} from 'src/utils/interfaces/auth.interface';
import {
  RefreshSessionManager,
  type SessionRecord,
  type SessionRepository,
} from './refresh-session.manager';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Sessions of the Nexus AI team. Privileged: checked against the database on every request. */
@Injectable()
export class PlatformSessionService extends RefreshSessionManager {
  protected readonly repository: SessionRepository;

  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {
    super();
    this.repository = this.createRepository();
  }

  protected ttlMs() {
    return PLATFORM_REFRESH_SESSION_TTL_HOURS * 3_600_000;
  }

  protected async onReuseDetected(session: SessionRecord, client: ClientMeta) {
    await this.audit.record({
      action: AUDIT_ACTIONS.PLATFORM_SESSION_REUSE_DETECTED,
      actorType: 'PLATFORM_ADMIN',
      actorId: session.ownerId,
      targetType: 'session',
      targetId: session.familyId,
      client,
    });
  }

  async resolveAccess(payload: PlatformAccessTokenPayload): Promise<PlatformAuth> {
    const [active, admin] = await Promise.all([
      this.repository.isFamilyActive(payload.sid),
      this.db.platformAdmin.findUnique({ where: { id: payload.sub }, select: { isActive: true } }),
    ]);
    if (!active || !admin?.isActive) throw new AppException(ERRORS.nest.unauthorized);
    return { realm: 'platform', platformAdminId: payload.sub, sessionFamilyId: payload.sid };
  }

  private createRepository(): SessionRepository {
    const sessions = this.db.platformSession;
    const active = () => ({ revokedAt: null, expiresAt: { gt: new Date() } });
    return {
      create: async ({ ownerId, familyId, tokenHash, expiresAt, client }) => {
        await sessions.create({
          data: { platformAdminId: ownerId, familyId, tokenHash, expiresAt, ...client },
        });
      },
      findByTokenHash: async (tokenHash) => {
        const s = await sessions.findUnique({ where: { tokenHash } });
        return s && { ...s, ownerId: s.platformAdminId };
      },
      revokeIfActive: async (id) => {
        const { count } = await sessions.updateMany({
          where: { id, revokedAt: null },
          data: { revokedAt: new Date(), lastUsedAt: new Date() },
        });
        return count === 1;
      },
      revokeFamily: async (familyId) => {
        await sessions.updateMany({
          where: { familyId, revokedAt: null },
          data: { revokedAt: new Date() },
        });
      },
      revokeOwner: async (platformAdminId, exceptFamilyId) => {
        const where = {
          platformAdminId,
          ...active(),
          ...(exceptFamilyId ? { familyId: { not: exceptFamilyId } } : {}),
        };
        const rows = await sessions.findMany({ where, select: { familyId: true } });
        await sessions.updateMany({ where, data: { revokedAt: new Date() } });
        return [...new Set(rows.map((r) => r.familyId))];
      },
      activeFamiliesOf: async (platformAdminId) => {
        const rows = await sessions.findMany({
          where: { platformAdminId, ...active() },
          select: { familyId: true },
          distinct: ['familyId'],
        });
        return rows.map((r) => r.familyId);
      },
      isFamilyActive: async (familyId) =>
        (await sessions.count({ where: { familyId, ...active() } })) > 0,
    };
  }
}
