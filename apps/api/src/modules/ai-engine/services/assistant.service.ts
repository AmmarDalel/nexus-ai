/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { AgentConfig } from 'src/utils/types';
import type { UpdateAssistantBodyDto } from '../dto/requests/ai.dto';
import type { AssistantDto } from '../dto/responses/ai.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

const toDto = (a: AgentConfig): AssistantDto => ({
  name: a.name,
  language: a.language,
  provider: a.provider,
  model: a.model,
  autoReply: a.autoReply,
  confidenceThreshold: a.confidenceThreshold,
  systemPrompt: a.systemPrompt,
  handoffMessage: a.handoffMessage,
  updatedAt: a.updatedAt.toISOString(),
});

@Injectable()
export class AssistantService {
  constructor(
    private readonly db: DatabaseService,
    private readonly audit: AuditService,
  ) {}

  async get(user: AuthUser): Promise<AssistantDto> {
    return toDto(
      await this.db.agentConfig.upsert({
        where: { tenantId: user.tenantId },
        update: {},
        create: { tenantId: user.tenantId },
      }),
    );
  }

  async update(user: AuthUser, dto: UpdateAssistantBodyDto): Promise<AssistantDto> {
    const a = await this.db.agentConfig.upsert({
      where: { tenantId: user.tenantId },
      update: { ...dto },
      create: { tenantId: user.tenantId, ...dto },
    });
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'assistant.updated',
      metadata: { ...dto },
    });
    return toDto(a);
  }
}
