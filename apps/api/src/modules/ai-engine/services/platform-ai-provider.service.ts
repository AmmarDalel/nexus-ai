/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { CryptoService } from 'src/modules/crypto/crypto.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import type { AIProviderConfig } from 'src/utils/types';
import type { UpdateAiProviderBodyDto } from '../dto/requests/ai.dto';
import type { AiProviderDto } from '../dto/responses/ai.dto';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Console Nexus AI : configuration globale des fournisseurs IA. Les clés ne sont jamais renvoyées. */
@Injectable()
export class PlatformAiProviderService {
  constructor(
    private readonly db: DatabaseService,
    private readonly crypto: CryptoService,
    private readonly config: ConfigService,
    private readonly audit: AuditService,
  ) {}

  async findAll(): Promise<AiProviderDto[]> {
    const rows = await this.db.aIProviderConfig.findMany({ orderBy: { provider: 'asc' } });
    return rows.map((r) => this.toDto(r));
  }

  async update(
    adminId: string,
    provider: string,
    dto: UpdateAiProviderBodyDto,
  ): Promise<AiProviderDto> {
    const existing = await this.db.aIProviderConfig.findUnique({ where: { provider } });
    if (!existing) throw new AppException(ERRORS.ai.providerNotFound);
    const { apiKey, ...rest } = dto;
    const row = await this.db.aIProviderConfig.update({
      where: { provider },
      data: { ...rest, ...(apiKey ? { apiKey: this.crypto.encrypt(apiKey) } : {}) },
    });
    await this.audit.log({
      actorType: 'PLATFORM_ADMIN',
      actorId: adminId,
      action: 'ai_provider.updated',
      target: provider,
      metadata: { ...rest, apiKeyChanged: !!apiKey },
    });
    return this.toDto(row);
  }

  private toDto(r: AIProviderConfig): AiProviderDto {
    const envKey =
      r.provider === 'anthropic'
        ? this.config.get<string>('ai.anthropicApiKey')
        : this.config.get<string>('ai.openaiApiKey');
    return {
      provider: r.provider,
      enabled: r.enabled,
      defaultModel: r.defaultModel,
      fallback: r.fallback,
      hasApiKey: !!r.apiKey || !!envKey,
      updatedAt: r.updatedAt.toISOString(),
    };
  }
}
