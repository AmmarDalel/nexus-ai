/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ChatAnthropic } from '@langchain/anthropic';
import type { BaseChatModel } from '@langchain/core/language_models/chat_models';
import { ChatOpenAI } from '@langchain/openai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppException } from 'src/common/exceptions/app.exception';
import { CryptoService } from 'src/modules/crypto/crypto.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface ResolvedModel {
  provider: string;
  model: string;
  llm: BaseChatModel;
}

/** Choisit le modèle : préférence de l'espace → configuration globale de la console → repli. */
@Injectable()
export class LlmProviderService {
  constructor(
    private readonly db: DatabaseService,
    private readonly crypto: CryptoService,
    private readonly config: ConfigService,
  ) {}

  async resolve(preferred: { provider: string; model?: string }): Promise<ResolvedModel> {
    const configs = await this.db.aIProviderConfig.findMany({ where: { enabled: true } });
    const primary = configs.find((c) => c.provider === preferred.provider) ?? configs[0];
    const candidates = [primary, configs.find((c) => c.provider === primary?.fallback)].filter(
      (c) => !!c,
    );
    for (const c of candidates) {
      const apiKey = this.apiKey(c.provider, c.apiKey);
      if (!apiKey) continue;
      const model =
        c.provider === preferred.provider && preferred.model ? preferred.model : c.defaultModel;
      return { provider: c.provider, model, llm: this.build(c.provider, model, apiKey) };
    }
    throw new AppException(ERRORS.ai.providerNotConfigured);
  }

  private apiKey(provider: string, stored: string | null): string | undefined {
    if (stored) return this.crypto.decrypt(stored);
    if (provider === 'anthropic') return this.config.get<string>('ai.anthropicApiKey');
    if (provider === 'openai') return this.config.get<string>('ai.openaiApiKey');
    return undefined;
  }

  private build(provider: string, model: string, apiKey: string): BaseChatModel {
    if (provider === 'anthropic')
      return new ChatAnthropic({ model, apiKey, temperature: 0.3, maxTokens: 1024 });
    if (provider === 'openai') return new ChatOpenAI({ model, apiKey, temperature: 0.3 });
    throw new AppException(ERRORS.ai.providerNotFound);
  }
}
