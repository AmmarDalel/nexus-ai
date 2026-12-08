/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from 'src/modules/database/database.service';
import type { KnowledgeSearchResultDto } from '../dto/responses/knowledge.dto';
import { toVectorLiteral } from '../knowledge.mapper';
import { EmbeddingsService } from './embeddings.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Recherche sémantique pgvector (index HNSW), toujours isolée par tenantId. */
@Injectable()
export class RetrievalService {
  constructor(
    private readonly db: DatabaseService,
    private readonly embeddings: EmbeddingsService,
  ) {}

  async search(tenantId: string, question: string, k = 5): Promise<KnowledgeSearchResultDto[]> {
    const vector = toVectorLiteral(await this.embeddings.embedQuery(question));
    return this.db.$queryRaw<KnowledgeSearchResultDto[]>`
      SELECT c."documentId", d.title, c.content, 1 - (c.embedding <=> ${vector}::vector) AS score
      FROM document_chunks c
      JOIN knowledge_documents d ON d.id = c."documentId"
      WHERE c."tenantId" = ${tenantId} AND c.embedding IS NOT NULL
      ORDER BY c.embedding <=> ${vector}::vector
      LIMIT ${k}`;
  }
}
