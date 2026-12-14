/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable, Logger } from '@nestjs/common';
import { DatabaseService } from 'src/modules/database/database.service';
import type { AuditAction } from 'src/utils/constants/audit.constant';
import type { AuditActorType } from 'src/utils/enums';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';
import type { Prisma } from 'src/utils/types';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface AuditEntry {
  action: AuditAction;
  actorType: AuditActorType;
  actorId?: string | null;
  workspaceId?: string | null;
  targetType?: string;
  targetId?: string;
  metadata?: Prisma.InputJsonObject;
  client?: ClientMeta;
}

/** Append-only security trail. Never blocks nor fails the audited operation. */
@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  constructor(private readonly db: DatabaseService) {}

  async record({ client, ...entry }: AuditEntry): Promise<void> {
    try {
      await this.db.auditLog.create({
        data: { ...entry, ip: client?.ip, userAgent: client?.userAgent },
      });
    } catch (e) {
      this.logger.error(`Audit entry "${entry.action}" not recorded: ${(e as Error).message}`);
    }
  }
}
