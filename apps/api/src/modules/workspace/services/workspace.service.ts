/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { randomUUID } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ObjectStorageService } from 'src/modules/storage/object-storage.service';
import { AUDIT_ACTIONS, type AuditAction } from 'src/utils/constants/audit.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { workspaceLogoKey } from 'src/utils/helpers/workspace-logo.helper';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import type { Prisma } from 'src/utils/types';
import type { UpdateWorkspaceRequestDto } from '../dto/requests/update-workspace.dto';
import type { WorkspaceSettingsResponseDto } from '../dto/responses/workspace-settings.dto';
import {
  mapWorkspaceToSettingsResponseDto,
  WORKSPACE_SETTINGS_SELECT,
  type WorkspaceSettingsRecord,
} from '../workspace.mapper';
import { LogoImageService } from './logo-image.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

type UpdatableField = keyof UpdateWorkspaceRequestDto;

const UPDATABLE_FIELDS = [
  'name',
  'sector',
  'teamSize',
  'timezone',
  'defaultLocale',
  'website',
  'supportEmail',
] as const satisfies readonly UpdatableField[];

/**
 * Settings of the caller's workspace. Every query is scoped to `auth.workspaceId`: no route takes
 * a workspace id from the client, so another tenant's workspace can never be addressed.
 */
@Injectable()
export class WorkspaceService {
  private readonly logger = new Logger(WorkspaceService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly storage: ObjectStorageService,
    private readonly logoImage: LogoImageService,
    private readonly audit: AuditService,
  ) {}

  async findSettings(auth: WorkspaceAuth): Promise<WorkspaceSettingsResponseDto> {
    return this.toDto(await this.findRecord(auth));
  }

  /** Writes only the fields that actually change; the audit trail names them, without values. */
  async update(
    auth: WorkspaceAuth,
    dto: UpdateWorkspaceRequestDto,
    client: ClientMeta,
  ): Promise<WorkspaceSettingsResponseDto> {
    const current = await this.findRecord(auth);
    const changed = UPDATABLE_FIELDS.filter(
      (field) => dto[field] !== undefined && dto[field] !== current[field],
    );
    if (!changed.length) return this.toDto(current);

    const data: Prisma.WorkspaceUpdateInput = Object.fromEntries(
      changed.map((field) => [field, dto[field]]),
    );
    const updated = await this.save(current.id, data);
    await this.record(auth, AUDIT_ACTIONS.WORKSPACE_UPDATED, client, { fields: changed });
    return this.toDto(updated);
  }

  /**
   * Stores the re-encoded logo under a new random name, then points the workspace to it. The
   * previous file is deleted only once nothing references it.
   */
  async updateLogo(
    auth: WorkspaceAuth,
    file: Express.Multer.File | undefined,
    client: ClientMeta,
  ): Promise<WorkspaceSettingsResponseDto> {
    if (!file?.buffer.length) throw new AppException(ERRORS.workspace.logoRequired);
    const current = await this.findRecord(auth);
    const image = await this.logoImage.encode(file.buffer);

    const key = workspaceLogoKey(current.id, randomUUID());
    await this.storage.put(key, image);
    let updated: WorkspaceSettingsRecord;
    try {
      updated = await this.save(current.id, { logoKey: key });
    } catch (e) {
      await this.discard(key);
      throw e;
    }
    await this.discard(current.logoKey);
    await this.record(auth, AUDIT_ACTIONS.WORKSPACE_LOGO_UPDATED, client);
    return this.toDto(updated);
  }

  async removeLogo(auth: WorkspaceAuth, client: ClientMeta): Promise<WorkspaceSettingsResponseDto> {
    const current = await this.findRecord(auth);
    if (!current.logoKey) return this.toDto(current);

    const updated = await this.save(current.id, { logoKey: null });
    await this.discard(current.logoKey);
    await this.record(auth, AUDIT_ACTIONS.WORKSPACE_LOGO_REMOVED, client);
    return this.toDto(updated);
  }

  /* ------------------------------- Helpers -------------------------------- */

  private toDto(workspace: WorkspaceSettingsRecord): WorkspaceSettingsResponseDto {
    return mapWorkspaceToSettingsResponseDto(workspace, (key) => this.storage.publicUrl(key));
  }

  private async findRecord(auth: WorkspaceAuth): Promise<WorkspaceSettingsRecord> {
    const workspace = await this.db.workspace.findFirst({
      where: { id: auth.workspaceId, deletedAt: null },
      select: WORKSPACE_SETTINGS_SELECT,
    });
    if (!workspace) throw new AppException(ERRORS.workspace.workspaceNotFound);
    return workspace;
  }

  private save(id: string, data: Prisma.WorkspaceUpdateInput): Promise<WorkspaceSettingsRecord> {
    return this.db.workspace.update({ where: { id }, data, select: WORKSPACE_SETTINGS_SELECT });
  }

  /** A logo no longer referenced. Failing to delete it only leaves an orphan file behind. */
  private async discard(key: string | null): Promise<void> {
    if (!key) return;
    try {
      await this.storage.remove(key);
    } catch (e) {
      this.logger.warn(`Logo "${key}" not deleted: ${(e as Error).message}`);
    }
  }

  private record(
    auth: WorkspaceAuth,
    action: AuditAction,
    client: ClientMeta,
    metadata?: Prisma.InputJsonObject,
  ) {
    return this.audit.record({
      action,
      actorType: 'USER',
      actorId: auth.userId,
      workspaceId: auth.workspaceId,
      targetType: 'workspace',
      targetId: auth.workspaceId,
      metadata,
      client,
    });
  }
}
