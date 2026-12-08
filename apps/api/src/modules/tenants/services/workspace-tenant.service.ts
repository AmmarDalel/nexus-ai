/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { UpdateWorkspaceBodyDto } from '../dto/requests/update-workspace.dto';
import type { WorkspaceDto } from '../dto/responses/workspace.dto';
import { mapTenantToWorkspaceDto } from '../tenants.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

@Injectable()
export class WorkspaceTenantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async get(user: AuthUser): Promise<WorkspaceDto> {
    const t = await this.db.tenant.findUnique({ where: { id: user.tenantId } });
    if (!t) throw new AppException(ERRORS.workspace.workspaceNotFound);
    return mapTenantToWorkspaceDto(t);
  }

  async update(user: AuthUser, dto: UpdateWorkspaceBodyDto): Promise<WorkspaceDto> {
    const t = await this.db.tenant.update({ where: { id: user.tenantId }, data: { ...dto } });
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'workspace.updated',
      metadata: { ...dto },
    });
    return mapTenantToWorkspaceDto(t);
  }

  /** Réservé à l'Owner : la cible devient Owner, l'ancien Owner devient Admin. */
  async transferOwnership(user: AuthUser, membershipId: string): Promise<void> {
    const target = await this.db.membership.findFirst({
      where: { id: membershipId, tenantId: user.tenantId, status: 'ACTIVE' },
    });
    if (!target || target.id === user.membershipId)
      throw new AppException(ERRORS.workspace.invalidTransferTarget);
    await this.db.$transaction([
      this.db.membership.update({ where: { id: target.id }, data: { role: 'OWNER' } }),
      this.db.membership.update({ where: { id: user.membershipId }, data: { role: 'ADMIN' } }),
    ]);
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'workspace.ownership_transferred',
      target: target.userId,
    });
  }
}
