/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import type { Job } from 'bullmq';
import { randomUUID } from 'node:crypto';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { QUEUES } from 'src/utils/constants/queues.constant';
import { chunkText, htmlToText, toVectorLiteral } from '../knowledge.mapper';
import { EmbeddingsService } from '../services/embeddings.service';
import type { KnowledgeIngestJob } from '../services/knowledge.service';

/* -------------------------------------------------------------------------- */
/*                                 Processor                                  */
/* -------------------------------------------------------------------------- */

@Processor(QUEUES.KNOWLEDGE_INGEST, { concurrency: 2 })
export class KnowledgeIngestProcessor extends WorkerHost {
  private readonly logger = new Logger(KnowledgeIngestProcessor.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly embeddings: EmbeddingsService,
  ) {
    super();
  }

  async process(job: Job<KnowledgeIngestJob>) {
    const doc = await this.db.knowledgeDocument.findUnique({ where: { id: job.data.documentId } });
    if (!doc) return;
    await this.db.knowledgeDocument.update({
      where: { id: doc.id },
      data: { status: 'PROCESSING', error: null },
    });
    try {
      const text =
        doc.sourceType === 'URL' ? await this.fetchPage(doc.sourceUrl ?? '') : (doc.content ?? '');
      const chunks = chunkText(text);
      const vectors = await this.embeddings.embedDocuments(chunks);

      await this.db.$transaction(async (tx) => {
        await tx.documentChunk.deleteMany({ where: { documentId: doc.id } });
        for (const [i, content] of chunks.entries()) {
          const vector = toVectorLiteral(vectors[i] ?? []);
          await tx.$executeRaw`
            INSERT INTO document_chunks (id, "tenantId", "documentId", position, content, tokens, embedding, "createdAt")
            VALUES (${randomUUID()}, ${doc.tenantId}, ${doc.id}, ${i}, ${content}, ${Math.ceil(content.length / 4)}, ${vector}::vector, now())`;
        }
        await tx.knowledgeDocument.update({
          where: { id: doc.id },
          data: { status: 'READY', chunkCount: chunks.length },
        });
      });
      this.logger.log(`Document ${doc.id} indexé (${chunks.length} passages)`);
    } catch (e) {
      await this.db.knowledgeDocument.update({
        where: { id: doc.id },
        data: { status: 'FAILED', error: (e as Error).message.slice(0, 500) },
      });
      throw e;
    }
  }

  private async fetchPage(url: string): Promise<string> {
    const res = await fetch(url, {
      headers: { 'user-agent': 'NexusAI-KnowledgeBot/1.0' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok)
      throw new Error(`${ERRORS.knowledge.documentFetchFailed.message} (HTTP ${res.status})`);
    return htmlToText(await res.text());
  }
}
