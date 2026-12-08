/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceKnowledgeController } from './controllers/workspace-knowledge.controller';
import { KnowledgeIngestProcessor } from './processors/knowledge-ingest.processor';
import { EmbeddingsService } from './services/embeddings.service';
import { KnowledgeService } from './services/knowledge.service';
import { RetrievalService } from './services/retrieval.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceKnowledgeController],
  providers: [KnowledgeService, EmbeddingsService, RetrievalService, KnowledgeIngestProcessor],
  exports: [RetrievalService],
})
export class KnowledgeBaseModule {}
