/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { AuditActorType } from 'src/utils/enums';
import type { Prisma } from 'src/utils/types';
import { DatabaseService } from 'src/modules/database/database.service';
import type { GetAuditLogsQueryDto } from '../dto/requests/get-audit-logs.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface AuditEntry {
  tenantId?: string | null;
  actorType: AuditActorType;
  actorId?: string | null;
  action: string;
  target?: string;
  metadata?: Prisma.InputJsonValue;
  ip?: string;
}

/** Journal immuable des actions sensibles des clients et de l'équipe Nexus AI. */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly db: DatabaseService) {}

  /** Ne fait jamais échouer l'action auditée. */
  async log(entry: AuditEntry): Promise<void> {
    try {
      await this.db.auditLog.create({ data: entry });
    } catch (e) {
      this.logger.warn(`Audit non enregistré (${entry.action}) : ${(e as Error).message}`);
    }
  }

  async findAll(query: GetAuditLogsQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const where: Prisma.AuditLogWhereInput = {
      ...(query.tenantId ? { tenantId: query.tenantId } : {}),
      ...(query.actorType ? { actorType: query.actorType } : {}),
      ...(query.action ? { action: { startsWith: query.action } } : {}),
    };
    const [nodes, total] = await this.db.$transaction([
      this.db.auditLog.findMany({ where, orderBy: { createdAt: 'desc' }, skip, take: limit }),
      this.db.auditLog.count({ where }),
    ]);
    return buildPaginatedResponse(
      nodes.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() })),
      total,
      page,
      limit,
    );
  }
}
