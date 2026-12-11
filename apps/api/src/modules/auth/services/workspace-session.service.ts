/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { RedisService } from 'src/modules/redis/redis.service';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import {
  REFRESH_SESSION_TTL_DAYS,
  SESSION_STATE_CACHE_SECONDS,
} from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { DOMAIN_EVENTS, type SessionAccessChangedEvent } from 'src/utils/constants/events.constant';
import type { WorkspaceRole } from 'src/utils/enums';
import type {
  ClientMeta,
  WorkspaceAccessTokenPayload,
  WorkspaceAuth,
} from 'src/utils/interfaces/auth.interface';
import { assertWorkspaceAccess } from '../auth.policy';
import {
  RefreshSessionManager,
  type SessionRecord,
  type SessionRepository,
} from './refresh-session.manager';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

interface CachedAccess {
  userId: string;
  memberId: string;
  workspaceId: string;
  role: WorkspaceRole;
}

const cacheKey = (familyId: string) => `auth:ws-session:${familyId}`;

/** Sessions of workspace members, and the access check run on every authenticated request. */
@Injectable()
export class WorkspaceSessionService extends RefreshSessionManager {
  protected readonly repository: SessionRepository;

  constructor(
    private readonly db: DatabaseService,
    private readonly redis: RedisService,
    private readonly audit: AuditService,
    private readonly events: EventEmitter2,
  ) {
    super();
    this.repository = this.createRepository();
  }

  protected ttlMs() {
    return REFRESH_SESSION_TTL_DAYS * 24 * 3_600_000;
  }

  protected async onReuseDetected(session: SessionRecord, client: ClientMeta) {
    await this.audit.record({
      action: AUDIT_ACTIONS.SESSION_REUSE_DETECTED,
      actorType: 'USER',
      actorId: session.ownerId,
      targetType: 'session',
      targetId: session.familyId,
      client,
    });
  }

  /** Every revocation and access change lands here: drop the cache, tell live connections. */
  protected override async forgetFamilies(familyIds: string[]) {
    if (!familyIds.length) return;
    await this.redis.client.del(...familyIds.map(cacheKey));
    this.events.emit(DOMAIN_EVENTS.SESSION_ACCESS_CHANGED, {
      familyIds,
    } satisfies SessionAccessChangedEvent);
  }

  /**
   * Validates the state behind a verified access token: live session, active member, open
   * workspace. The role is read fresh (cached for a few seconds), never trusted from the token.
   */
  async resolveAccess(payload: WorkspaceAccessTokenPayload): Promise<WorkspaceAuth> {
    const cached = await this.redis.client.get(cacheKey(payload.sid));
    const state = cached ? (JSON.parse(cached) as CachedAccess) : await this.loadAccess(payload);
    if (
      state.userId !== payload.sub ||
      state.memberId !== payload.mid ||
      state.workspaceId !== payload.wid
    )
      throw new AppException(ERRORS.nest.unauthorized);

    return { realm: 'workspace', ...state, sessionFamilyId: payload.sid };
  }

  /** Drops the cached access of every device of a user: the next request reads fresh state. */
  async forgetUser(userId: string): Promise<void> {
    await this.forgetFamilies(await this.repository.activeFamiliesOf(userId));
  }

  private async loadAccess(payload: WorkspaceAccessTokenPayload): Promise<CachedAccess> {
    const [active, member] = await Promise.all([
      this.repository.isFamilyActive(payload.sid),
      this.db.workspaceMember.findUnique({
        where: { id: payload.mid },
        select: {
          userId: true,
          workspaceId: true,
          role: true,
          status: true,
          workspace: { select: { status: true, deletedAt: true } },
          user: { select: { deletedAt: true } },
        },
      }),
    ]);
    if (!active || !member || member.user.deletedAt)
      throw new AppException(ERRORS.nest.unauthorized);
    assertWorkspaceAccess(member);

    const state: CachedAccess = {
      userId: member.userId,
      memberId: payload.mid,
      workspaceId: member.workspaceId,
      role: member.role,
    };
    await this.redis.client.set(
      cacheKey(payload.sid),
      JSON.stringify(state),
      'EX',
      SESSION_STATE_CACHE_SECONDS,
    );
    return state;
  }

  private createRepository(): SessionRepository {
    const sessions = this.db.session;
    const active = () => ({ revokedAt: null, expiresAt: { gt: new Date() } });
    return {
      create: async ({ ownerId, familyId, tokenHash, expiresAt, client }) => {
        await sessions.create({
          data: { userId: ownerId, familyId, tokenHash, expiresAt, ...client },
        });
      },
      findByTokenHash: async (tokenHash) => {
        const s = await sessions.findUnique({ where: { tokenHash } });
        return s && { ...s, ownerId: s.userId };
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
      revokeOwner: async (userId, exceptFamilyId) => {
        const where = {
          userId,
          ...active(),
          ...(exceptFamilyId ? { familyId: { not: exceptFamilyId } } : {}),
        };
        const rows = await sessions.findMany({ where, select: { familyId: true } });
        await sessions.updateMany({ where, data: { revokedAt: new Date() } });
        return [...new Set(rows.map((r) => r.familyId))];
      },
      activeFamiliesOf: async (userId) => {
        const rows = await sessions.findMany({
          where: { userId, ...active() },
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
