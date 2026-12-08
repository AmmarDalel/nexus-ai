/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PLAN_META } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { INVITATION_TTL_DAYS } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { addDays, addMinutes, randomToken, sha256 } from 'src/utils/helpers/crypto.helper';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import { isUniqueConstraintError } from 'src/utils/helpers/prisma.helper';
import type { Prisma } from 'src/utils/types';
import type {
  ChangePlanBodyDto,
  CreateWorkspaceBodyDto,
  DeactivateWorkspaceBodyDto,
  ExceptionalAccessBodyDto,
  GetPlatformWorkspacesQueryDto,
  SuspendWorkspaceBodyDto,
} from '../dto/requests/platform-workspace.dto';
import type {
  PlatformWorkspaceDetailDto,
  PlatformWorkspaceItemDto,
} from '../dto/responses/workspace.dto';
import { mapTenantToPlatformItemDto } from '../tenants.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const WITH_OWNER = {
  memberships: { where: { role: 'OWNER' as const }, include: { user: true }, take: 1 },
  _count: { select: { memberships: true } },
} satisfies Prisma.TenantInclude;

/** Console Nexus AI : cycle de vie des espaces clients. Chaque action est journalisée. */
@Injectable()
export class PlatformTenantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  async findAll(query: GetPlatformWorkspacesQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const where: Prisma.TenantWhereInput = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.plan ? { plan: query.plan } : {}),
      ...(query.search
        ? {
            OR: [
              { name: { contains: query.search, mode: 'insensitive' } },
              { slug: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };
    const [rows, total] = await this.db.$transaction([
      this.db.tenant.findMany({
        where,
        include: WITH_OWNER,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.tenant.count({ where }),
    ]);
    return buildPaginatedResponse(rows.map(mapTenantToPlatformItemDto), total, page, limit);
  }

  async findOne(id: string): Promise<PlatformWorkspaceDetailDto> {
    const t = await this.db.tenant.findUnique({
      where: { id },
      include: { ...WITH_OWNER, _count: { select: { memberships: true, channels: true } } },
    });
    if (!t) throw new AppException(ERRORS.workspace.workspaceNotFound);
    const since = addDays(new Date(), -30);
    const [conversations30d, cost] = await Promise.all([
      this.db.conversation.count({ where: { tenantId: id, createdAt: { gte: since } } }),
      this.db.aIUsage.aggregate({
        where: { tenantId: id, createdAt: { gte: since } },
        _sum: { costMicros: true },
      }),
    ]);
    return {
      ...mapTenantToPlatformItemDto(t),
      suspendReason: t.suspendReason,
      trialEndsAt: t.trialEndsAt?.toISOString() ?? null,
      channels: t._count.channels,
      conversations30d,
      aiCostMicros30d: cost._sum.costMicros ?? 0,
    };
  }

  async create(adminId: string, dto: CreateWorkspaceBodyDto): Promise<PlatformWorkspaceItemDto> {
    const meta = PLAN_META[dto.plan];
    const token = randomToken();
    try {
      const tenant = await this.db.$transaction(async (tx) => {
        const tenant = await tx.tenant.create({
          data: {
            name: dto.name,
            slug: dto.slug,
            plan: dto.plan,
            status: dto.trialDays > 0 ? 'TRIAL' : 'ACTIVE',
            trialEndsAt: dto.trialDays > 0 ? addDays(new Date(), dto.trialDays) : null,
            agentConfig: { create: {} },
            subscription: {
              create: {
                plan: dto.plan,
                priceCents: meta.priceCents,
                seats: meta.seats,
                currentPeriodEnd: addDays(new Date(), 30),
              },
            },
          },
          include: WITH_OWNER,
        });
        // Le futur Owner crée son compte (ou se connecte) depuis le lien d'invitation.
        await tx.invitation.create({
          data: {
            tenantId: tenant.id,
            email: dto.ownerEmail.toLowerCase(),
            role: 'OWNER',
            tokenHash: sha256(token),
            invitedById: adminId,
            expiresAt: addDays(new Date(), INVITATION_TTL_DAYS),
          },
        });
        return tenant;
      });
      if (dto.sendInvitation !== false) {
        await this.mail.send(dto.ownerEmail, 'invitation', {
          inviter: 'L’équipe Nexus AI',
          workspace: dto.name,
          role: 'Owner',
          url: `${this.config.getOrThrow<string>('app.webAppUrl')}/auth/invitation?token=${token}`,
        });
      }
      await this.audit.log({
        tenantId: tenant.id,
        actorType: 'PLATFORM_ADMIN',
        actorId: adminId,
        action: 'workspace.created',
        metadata: { plan: dto.plan },
      });
      return mapTenantToPlatformItemDto(tenant);
    } catch (e) {
      if (isUniqueConstraintError(e)) throw new AppException(ERRORS.workspace.slugAlreadyUsed);
      throw e;
    }
  }

  async changePlan(adminId: string, id: string, dto: ChangePlanBodyDto) {
    const t = await this.require(id);
    const meta = PLAN_META[dto.plan];
    await this.db.$transaction([
      this.db.tenant.update({ where: { id }, data: { plan: dto.plan } }),
      this.db.subscription.upsert({
        where: { tenantId: id },
        update: { plan: dto.plan, priceCents: meta.priceCents, seats: meta.seats },
        create: {
          tenantId: id,
          plan: dto.plan,
          priceCents: meta.priceCents,
          seats: meta.seats,
          currentPeriodEnd: addDays(new Date(), 30),
        },
      }),
    ]);
    await this.audit.log({
      tenantId: id,
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'workspace.plan_changed',
      metadata: { from: t.plan, to: dto.plan },
    });
    return this.findOne(id);
  }

  async suspend(adminId: string, id: string, dto: SuspendWorkspaceBodyDto) {
    const t = await this.require(id);
    if (t.status === 'SUSPENDED' || t.status === 'DEACTIVATED')
      throw new AppException(ERRORS.workspace.invalidStatusTransition);
    await this.db.$transaction([
      this.db.tenant.update({
        where: { id },
        data: { status: 'SUSPENDED', suspendedAt: new Date(), suspendReason: dto.reason },
      }),
      this.db.refreshToken.updateMany({
        where: { tenantId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
    ]);
    if (dto.notifyOwner !== false) {
      const owner = await this.db.membership.findFirst({
        where: { tenantId: id, role: 'OWNER' },
        include: { user: true },
      });
      if (owner)
        await this.mail.send(owner.user.email, 'workspace-suspended', {
          workspace: t.name,
          reason: dto.reason,
        });
    }
    await this.audit.log({
      tenantId: id,
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'workspace.suspended',
      metadata: { reason: dto.reason },
    });
    return this.findOne(id);
  }

  async reactivate(adminId: string, id: string) {
    const t = await this.require(id);
    if (t.status !== 'SUSPENDED' && t.status !== 'DEACTIVATED')
      throw new AppException(ERRORS.workspace.invalidStatusTransition);
    await this.db.tenant.update({
      where: { id },
      data: { status: 'ACTIVE', suspendedAt: null, suspendReason: null },
    });
    await this.audit.log({
      tenantId: id,
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'workspace.reactivated',
    });
    return this.findOne(id);
  }

  /** Désactivation : données conservées, accès coupé ; il faut retaper le slug pour confirmer. */
  async deactivate(adminId: string, id: string, dto: DeactivateWorkspaceBodyDto) {
    const t = await this.require(id);
    if (dto.confirmSlug !== t.slug)
      throw new AppException(ERRORS.workspace.slugConfirmationMismatch);
    if (t.status === 'DEACTIVATED')
      throw new AppException(ERRORS.workspace.invalidStatusTransition);
    await this.db.$transaction([
      this.db.tenant.update({
        where: { id },
        data: { status: 'DEACTIVATED', suspendReason: dto.reason },
      }),
      this.db.refreshToken.updateMany({
        where: { tenantId: id, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      this.db.channelConnection.updateMany({
        where: { tenantId: id },
        data: { status: 'DISCONNECTED' },
      }),
    ]);
    await this.audit.log({
      tenantId: id,
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'workspace.deactivated',
      metadata: { reason: dto.reason },
    });
    return this.findOne(id);
  }

  /** Accès exceptionnel : justifié, limité dans le temps, journalisé et notifié à l'Owner. */
  async grantExceptionalAccess(adminId: string, id: string, dto: ExceptionalAccessBodyDto) {
    const t = await this.require(id);
    const access = await this.db.exceptionalAccess.create({
      data: {
        tenantId: id,
        platformAdminId: adminId,
        ticketRef: dto.ticketRef.toUpperCase(),
        justification: dto.justification,
        scope: dto.scope ?? 'READ_ONLY',
        expiresAt: addMinutes(new Date(), dto.durationMinutes),
      },
    });
    const owner = await this.db.membership.findFirst({
      where: { tenantId: id, role: 'OWNER' },
      include: { user: true },
    });
    if (owner)
      await this.mail.send(owner.user.email, 'exceptional-access', {
        workspace: t.name,
        ticket: access.ticketRef,
        minutes: dto.durationMinutes,
      });
    await this.audit.log({
      tenantId: id,
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'workspace.exceptional_access',
      metadata: { ticket: access.ticketRef, minutes: dto.durationMinutes },
    });
    return { id: access.id, expiresAt: access.expiresAt.toISOString(), scope: access.scope };
  }

  private async require(id: string) {
    const t = await this.db.tenant.findUnique({ where: { id } });
    if (!t) throw new AppException(ERRORS.workspace.workspaceNotFound);
    return t;
  }
}
