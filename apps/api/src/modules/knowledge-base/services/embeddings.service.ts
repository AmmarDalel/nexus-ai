/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { OpenAIEmbeddings } from '@langchain/openai';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constants';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Embeddings (1536 dimensions, cf. colonne vector(1536)). */
@Injectable()
export class EmbeddingsService {
  private client?: OpenAIEmbeddings;

  constructor(private readonly config: ConfigService) {}

  private get embeddings(): OpenAIEmbeddings {
    const apiKey = this.config.get<string>('ai.openaiApiKey');
    if (!apiKey) throw new AppException(ERRORS.ai.providerNotConfigured);
    this.client ??= new OpenAIEmbeddings({
      apiKey,
      model: this.config.getOrThrow<string>('ai.embeddingModel'),
    });
    return this.client;
  }

  embedQuery(text: string) {
    return this.embeddings.embedQuery(text);
  }

  embedDocuments(texts: string[]) {
    return this.embeddings.embedDocuments(texts);
  }
}
