/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { conversationScope, REALTIME_EVENTS } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { RealtimeService } from 'src/modules/realtime/realtime.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import {
  type ConversationAssignedEvent,
  type ConversationResolvedEvent,
  DOMAIN_EVENTS,
} from 'src/utils/constants/events.constant';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { Prisma } from 'src/utils/types';
import { mapConversationToDetailDto, mapConversationToItemDto } from '../conversations.mapper';
import type {
  GetConversationsQueryDto,
  UpdateConversationBodyDto,
} from '../dto/requests/conversation.dto';
import type { ConversationDetailDto } from '../dto/responses/conversation.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const ACTIVE_ASSIGNMENT = {
  where: { endedAt: null },
  include: { membership: { select: { id: true, user: { select: { name: true } } } } },
  take: 1,
} satisfies Prisma.Conversation$assignmentsArgs;

@Injectable()
export class ConversationsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly events: EventEmitter2,
    private readonly realtime: RealtimeService,
  ) {}

  /** Périmètre selon le rôle : Owner/Admin tout, Supervisor son équipe (+ non affectées), Agent ses conversations. */
  async scopeWhere(user: AuthUser): Promise<Prisma.ConversationWhereInput> {
    const scope = conversationScope(user.role);
    if (scope === 'all') return { tenantId: user.tenantId };
    if (scope === 'assigned')
      return {
        tenantId: user.tenantId,
        assignments: { some: { membershipId: user.membershipId, endedAt: null } },
      };
    const me = await this.db.membership.findUniqueOrThrow({
      where: { id: user.membershipId },
      select: { teamId: true },
    });
    const team = me.teamId ?? '__none__';
    return {
      tenantId: user.tenantId,
      OR: [
        { teamId: team },
        { assignments: { some: { endedAt: null, membership: { teamId: team } } } },
        { assignments: { none: { endedAt: null } } },
      ],
    };
  }

  async findAll(user: AuthUser, query: GetConversationsQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const s = query.search;
    const where: Prisma.ConversationWhereInput = {
      AND: [
        await this.scopeWhere(user),
        query.status ? { status: query.status } : {},
        query.channel ? { channel: query.channel } : {},
        query.assignee === 'me'
          ? { assignments: { some: { membershipId: user.membershipId, endedAt: null } } }
          : {},
        query.assignee === 'unassigned' ? { assignments: { none: { endedAt: null } } } : {},
        query.assignee && !['me', 'unassigned'].includes(query.assignee)
          ? { assignments: { some: { membershipId: query.assignee, endedAt: null } } }
          : {},
        s
          ? {
              OR: [
                { contact: { name: { contains: s, mode: 'insensitive' } } },
                { subject: { contains: s, mode: 'insensitive' } },
              ],
            }
          : {},
      ],
    };
    const [rows, total] = await this.db.$transaction([
      this.db.conversation.findMany({
        where,
        include: {
          contact: { select: { id: true, name: true } },
          assignments: ACTIVE_ASSIGNMENT,
          messages: { where: { isInternalNote: false }, orderBy: { createdAt: 'desc' }, take: 1 },
        },
        orderBy: { lastMessageAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.conversation.count({ where }),
    ]);
    return buildPaginatedResponse(rows.map(mapConversationToItemDto), total, page, limit);
  }

  async findOne(user: AuthUser, id: string): Promise<ConversationDetailDto> {
    const c = await this.db.conversation.findFirst({
      where: { AND: [await this.scopeWhere(user), { id }] },
      include: {
        contact: { select: { id: true, name: true } },
        assignments: ACTIVE_ASSIGNMENT,
        connection: { select: { displayName: true } },
      },
    });
    if (!c) throw new AppException(ERRORS.conversation.conversationNotFound);
    return mapConversationToDetailDto(c);
  }

  async update(
    user: AuthUser,
    id: string,
    dto: UpdateConversationBodyDto,
  ): Promise<ConversationDetailDto> {
    await this.findOne(user, id);
    const { assigneeId: requested, ...data } = dto;
    // 'me' : l'utilisateur s'affecte lui-même la conversation.
    const assigneeId = requested === 'me' ? user.membershipId : requested;
    const c = await this.db.conversation.update({
      where: { id },
      data: { ...data, ...(data.status === 'RESOLVED' ? { resolvedAt: new Date() } : {}) },
    });
    if (assigneeId !== undefined) await this.assign(user.tenantId, id, assigneeId, user.userId);
    if (data.status === 'RESOLVED') {
      const evt: ConversationResolvedEvent = { tenantId: user.tenantId, conversationId: id };
      this.events.emit(DOMAIN_EVENTS.CONVERSATION_RESOLVED, evt);
    }
    this.realtime.toTenant(user.tenantId, REALTIME_EVENTS.conversationUpdated, {
      conversationId: id,
      status: c.status,
      assigneeId: assigneeId ?? null,
    });
    return this.findOne(user, id);
  }

  /** Clôt l'affectation active puis en ouvre une nouvelle : l'historique est conservé. */
  async assign(
    tenantId: string,
    conversationId: string,
    membershipId: string | null,
    assignedById: string | null,
  ): Promise<void> {
    if (membershipId) {
      const m = await this.db.membership.findFirst({
        where: { id: membershipId, tenantId, status: 'ACTIVE' },
        select: { id: true },
      });
      if (!m) throw new AppException(ERRORS.conversation.assigneeNotFound);
    }
    await this.db.$transaction(async (tx) => {
      await tx.assignment.updateMany({
        where: { conversationId, endedAt: null },
        data: { endedAt: new Date() },
      });
      if (membershipId)
        await tx.assignment.create({
          data: { tenantId, conversationId, membershipId, assignedById },
        });
    });
    const evt: ConversationAssignedEvent = { tenantId, conversationId, membershipId, assignedById };
    this.events.emit(DOMAIN_EVENTS.CONVERSATION_ASSIGNED, evt);
  }
}
