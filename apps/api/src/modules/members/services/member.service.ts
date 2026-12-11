/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import {
  MEMBER_ACTIVITY_LIMIT,
  canManageRole,
  type MemberActivityItem,
  type Paginated,
  type WorkspaceRole,
} from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { WorkspaceSessionService } from 'src/modules/auth/services/workspace-session.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { AUDIT_ACTIONS, type AuditAction } from 'src/utils/constants/audit.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import type { Prisma } from 'src/utils/types';
import type { ListMembersRequestDto } from '../dto/requests/list-members.dto';
import type { MembersSummaryResponseDto } from '../dto/responses/members-summary.dto';
import type { WorkspaceMemberResponseDto } from '../dto/responses/workspace-member.dto';
import {
  ACTIVITY_LOG_SELECT,
  MANAGED_ACTIVITY,
  SELF_ACTIVITY,
  mapActivity,
} from '../member-activity.mapper';
import {
  MEMBER_ITEM_SELECT,
  PENDING_INVITATION,
  mapMemberToResponseDto,
} from '../members.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/**
 * Team management. Every query is scoped to the caller's workspace, and every change follows the
 * hierarchy rule: a member only manages strictly lower roles; only the Owner manages Admins.
 */
@Injectable()
export class MemberService {
  constructor(
    private readonly db: DatabaseService,
    private readonly sessions: WorkspaceSessionService,
    private readonly audit: AuditService,
  ) {}

  async list(
    auth: WorkspaceAuth,
    query: ListMembersRequestDto,
  ): Promise<Paginated<WorkspaceMemberResponseDto>> {
    const { page, limit, skip } = parsePagination(query);
    const search = query.search?.trim();
    const where: Prisma.WorkspaceMemberWhereInput = {
      workspaceId: auth.workspaceId,
      ...(query.role ? { role: query.role } : {}),
      ...(query.status ? { status: query.status } : {}),
      ...(search
        ? {
            user: {
              OR: [
                { name: { contains: search, mode: 'insensitive' } },
                { email: { contains: search, mode: 'insensitive' } },
              ],
            },
          }
        : {}),
    };
    const [members, total] = await this.db.$transaction([
      this.db.workspaceMember.findMany({
        where,
        select: MEMBER_ITEM_SELECT,
        orderBy: [{ role: 'asc' }, { joinedAt: 'asc' }],
        skip,
        take: limit,
      }),
      this.db.workspaceMember.count({ where }),
    ]);
    return buildPaginatedResponse(
      members.map((m) => mapMemberToResponseDto(m)),
      total,
      page,
      limit,
    );
  }

  async summary(auth: WorkspaceAuth): Promise<MembersSummaryResponseDto> {
    const workspaceId = auth.workspaceId;
    const [groups, invited] = await Promise.all([
      this.db.workspaceMember.groupBy({
        by: ['role', 'status'],
        where: { workspaceId },
        _count: { _all: true },
      }),
      this.db.invitation.count({ where: { workspaceId, ...PENDING_INVITATION } }),
    ]);

    const summary: MembersSummaryResponseDto = {
      active: 0,
      suspended: 0,
      invited,
      byRole: { OWNER: 0, ADMIN: 0, SUPERVISOR: 0, AGENT: 0 },
    };
    for (const { role, status, _count } of groups) {
      summary.byRole[role] += _count._all;
      if (status === 'ACTIVE') summary.active += _count._all;
      else summary.suspended += _count._all;
    }
    return summary;
  }

  async findOne(auth: WorkspaceAuth, memberId: string): Promise<WorkspaceMemberResponseDto> {
    const member = await this.db.workspaceMember.findFirst({
      where: { id: memberId, workspaceId: auth.workspaceId },
      select: MEMBER_ITEM_SELECT,
    });
    if (!member) throw new AppException(ERRORS.member.memberNotFound);
    return mapMemberToResponseDto(member);
  }

  /**
   * Sign-ins and changes to the member's access, most recent first. Their own entries are found by
   * their user (a password reset has no workspace); the changes made by others, by their
   * membership, inside this workspace only.
   */
  async activity(auth: WorkspaceAuth, memberId: string): Promise<MemberActivityItem[]> {
    const member = await this.db.workspaceMember.findFirst({
      where: { id: memberId, workspaceId: auth.workspaceId },
      select: { id: true, userId: true },
    });
    if (!member) throw new AppException(ERRORS.member.memberNotFound);

    const logs = await this.db.auditLog.findMany({
      where: {
        OR: [
          {
            actorType: 'USER',
            actorId: member.userId,
            action: { in: Object.keys(SELF_ACTIVITY) },
          },
          {
            workspaceId: auth.workspaceId,
            targetType: 'member',
            targetId: member.id,
            action: { in: Object.keys(MANAGED_ACTIVITY) },
          },
        ],
      },
      orderBy: { createdAt: 'desc' },
      take: MEMBER_ACTIVITY_LIMIT,
      select: ACTIVITY_LOG_SELECT,
    });

    const actorIds = [
      ...new Set(logs.map((log) => log.actorId).filter((id): id is string => !!id)),
    ].filter((id) => id !== member.userId);
    const actors = actorIds.length
      ? await this.db.user.findMany({
          where: { id: { in: actorIds } },
          select: { id: true, name: true },
        })
      : [];
    const names = new Map(actors.map((actor) => [actor.id, actor.name]));

    return logs.map((log) => mapActivity(log, member.userId, names));
  }

  async changeRole(
    auth: WorkspaceAuth,
    memberId: string,
    role: WorkspaceRole,
    client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    const target = await this.findManageable(auth, memberId);
    if (!canManageRole(auth.role, role)) throw new AppException(ERRORS.member.roleNotManageable);
    if (target.role === role) return mapMemberToResponseDto(target);

    const updated = await this.db.workspaceMember.update({
      where: { id: target.id },
      data: { role },
      select: MEMBER_ITEM_SELECT,
    });
    // The new role applies from the next request, on every device.
    await this.sessions.forgetUser(target.userId);
    await this.record(auth, AUDIT_ACTIONS.MEMBER_ROLE_CHANGED, target.id, client, {
      from: target.role,
      to: role,
    });
    return mapMemberToResponseDto(updated);
  }

  /** Immediate: every session of the member is revoked. */
  async suspend(
    auth: WorkspaceAuth,
    memberId: string,
    client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    const target = await this.findManageable(auth, memberId);
    const updated = await this.db.workspaceMember.update({
      where: { id: target.id },
      data: { status: 'SUSPENDED' },
      select: MEMBER_ITEM_SELECT,
    });
    await this.sessions.revokeAllOf(target.userId);
    await this.record(auth, AUDIT_ACTIONS.MEMBER_SUSPENDED, target.id, client);
    return mapMemberToResponseDto(updated);
  }

  async reactivate(
    auth: WorkspaceAuth,
    memberId: string,
    client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    const target = await this.findManageable(auth, memberId);
    const updated = await this.db.workspaceMember.update({
      where: { id: target.id },
      data: { status: 'ACTIVE' },
      select: MEMBER_ITEM_SELECT,
    });
    await this.record(auth, AUDIT_ACTIONS.MEMBER_REACTIVATED, target.id, client);
    return mapMemberToResponseDto(updated);
  }

  /**
   * Removes the member and their account: in the MVP a user belongs to exactly one workspace.
   * The audit trail keeps who was removed, by whom, and when.
   */
  async remove(auth: WorkspaceAuth, memberId: string, client: ClientMeta): Promise<void> {
    const target = await this.findManageable(auth, memberId);
    await this.sessions.forgetUser(target.userId);
    await this.db.user.delete({ where: { id: target.userId } });
    await this.record(auth, AUDIT_ACTIONS.MEMBER_REMOVED, target.id, client, {
      email: target.user.email,
      role: target.role,
    });
  }

  /** Same workspace, not oneself, and a role the caller is allowed to manage. */
  private async findManageable(auth: WorkspaceAuth, memberId: string) {
    const target = await this.db.workspaceMember.findFirst({
      where: { id: memberId, workspaceId: auth.workspaceId },
      select: MEMBER_ITEM_SELECT,
    });
    if (!target) throw new AppException(ERRORS.member.memberNotFound);
    if (target.id === auth.memberId) throw new AppException(ERRORS.member.cannotManageSelf);
    if (!canManageRole(auth.role, target.role))
      throw new AppException(ERRORS.member.roleNotManageable);
    return target;
  }

  private record(
    auth: WorkspaceAuth,
    action: AuditAction,
    memberId: string,
    client: ClientMeta,
    metadata?: Prisma.InputJsonObject,
  ) {
    return this.audit.record({
      action,
      actorType: 'USER',
      actorId: auth.userId,
      workspaceId: auth.workspaceId,
      targetType: 'member',
      targetId: memberId,
      metadata,
      client,
    });
  }
}
