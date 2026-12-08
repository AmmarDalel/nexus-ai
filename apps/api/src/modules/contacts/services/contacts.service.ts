/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import type { NormalizedMessage } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { Contact, Prisma } from 'src/utils/types';
import { mapContactToDetailDto, mapContactToItemDto, mapNoteToDto } from '../contacts.mapper';
import type { GetContactsQueryDto, UpdateContactBodyDto } from '../dto/requests/contact.dto';
import type { ContactDetailDto, ContactNoteDto } from '../dto/responses/contact.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const DETAIL = {
  identities: true,
  notes: { orderBy: { createdAt: 'desc' } },
  _count: { select: { conversations: true } },
} satisfies Prisma.ContactInclude;

@Injectable()
export class ContactsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  /** Retrouve le contact par son identité sur le canal, ou le crée. Jamais de fusion implicite. */
  async resolve(tenantId: string, m: NormalizedMessage): Promise<Contact> {
    const identity = await this.db.contactIdentity.findUnique({
      where: {
        tenantId_channel_externalId: {
          tenantId,
          channel: m.channel,
          externalId: m.externalContactId,
        },
      },
      include: { contact: true },
    });
    if (identity) return identity.contact;
    return this.db.contact.create({
      data: {
        tenantId,
        name: m.contactName ?? m.contactHandle ?? 'Visiteur',
        phone: m.channel === 'WHATSAPP' ? m.contactHandle : undefined,
        identities: {
          create: {
            tenantId,
            channel: m.channel,
            externalId: m.externalContactId,
            handle: m.contactHandle,
          },
        },
      },
    });
  }

  async findAll(user: AuthUser, query: GetContactsQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const s = query.search;
    const where: Prisma.ContactWhereInput = {
      tenantId: user.tenantId,
      ...(s
        ? {
            OR: [
              { name: { contains: s, mode: 'insensitive' } },
              { email: { contains: s, mode: 'insensitive' } },
              { phone: { contains: s } },
            ],
          }
        : {}),
    };
    const [rows, total] = await this.db.$transaction([
      this.db.contact.findMany({
        where,
        include: { identities: true, _count: { select: { conversations: true } } },
        orderBy: { updatedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.contact.count({ where }),
    ]);
    return buildPaginatedResponse(rows.map(mapContactToItemDto), total, page, limit);
  }

  async findOne(user: AuthUser, id: string): Promise<ContactDetailDto> {
    return mapContactToDetailDto(await this.require(user.tenantId, id));
  }

  async update(user: AuthUser, id: string, dto: UpdateContactBodyDto): Promise<ContactDetailDto> {
    await this.require(user.tenantId, id);
    return mapContactToDetailDto(
      await this.db.contact.update({ where: { id }, data: { ...dto }, include: DETAIL }),
    );
  }

  async addNote(user: AuthUser, contactId: string, body: string): Promise<ContactNoteDto> {
    await this.require(user.tenantId, contactId);
    return mapNoteToDto(
      await this.db.contactNote.create({
        data: { tenantId: user.tenantId, contactId, authorId: user.userId, body },
      }),
    );
  }

  /** Identités, conversations et notes de la source passent sur la cible. */
  async merge(user: AuthUser, sourceId: string, targetId: string): Promise<ContactDetailDto> {
    if (sourceId === targetId) throw new AppException(ERRORS.contact.cannotMergeSameContact);
    await Promise.all([
      this.require(user.tenantId, sourceId),
      this.require(user.tenantId, targetId),
    ]);
    await this.db.$transaction([
      this.db.contactIdentity.updateMany({
        where: { contactId: sourceId },
        data: { contactId: targetId },
      }),
      this.db.conversation.updateMany({
        where: { contactId: sourceId },
        data: { contactId: targetId },
      }),
      this.db.contactNote.updateMany({
        where: { contactId: sourceId },
        data: { contactId: targetId },
      }),
      this.db.contact.delete({ where: { id: sourceId } }),
    ]);
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'contacts.merged',
      target: targetId,
      metadata: { sourceId },
    });
    return this.findOne(user, targetId);
  }

  private async require(tenantId: string, id: string) {
    const c = await this.db.contact.findFirst({ where: { id, tenantId }, include: DETAIL });
    if (!c) throw new AppException(ERRORS.contact.contactNotFound);
    return c;
  }
}
