/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import type { Queue } from 'bullmq';
import type { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { QUEUES } from 'src/utils/constants/queues.constant';
import { buildPaginatedResponse, parsePagination } from 'src/utils/helpers/pagination.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { CreateKnowledgeDocumentBodyDto } from '../dto/requests/knowledge.dto';
import type {
  KnowledgeDocumentDto,
  KnowledgeSearchResultDto,
} from '../dto/responses/knowledge.dto';
import { mapDocumentToDto } from '../knowledge.mapper';
import { RetrievalService } from './retrieval.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export interface KnowledgeIngestJob {
  documentId: string;
}

@Injectable()
export class KnowledgeService {
  constructor(
    private readonly db: DatabaseService,
    private readonly retrieval: RetrievalService,
    @InjectQueue(QUEUES.KNOWLEDGE_INGEST) private readonly queue: Queue<KnowledgeIngestJob>,
  ) {}

  async findAll(user: AuthUser, query: PaginationQueryDto) {
    const { page, limit, skip } = parsePagination(query);
    const where = { tenantId: user.tenantId };
    const [rows, total] = await this.db.$transaction([
      this.db.knowledgeDocument.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.db.knowledgeDocument.count({ where }),
    ]);
    return buildPaginatedResponse(rows.map(mapDocumentToDto), total, page, limit);
  }

  /** Le document est indexé en tâche de fond (découpage + embeddings). */
  async create(user: AuthUser, dto: CreateKnowledgeDocumentBodyDto): Promise<KnowledgeDocumentDto> {
    const doc = await this.db.knowledgeDocument.create({
      data: {
        tenantId: user.tenantId,
        title: dto.title,
        sourceType: dto.sourceType,
        sourceUrl: dto.url,
        content: dto.content,
      },
    });
    await this.queue.add('ingest', { documentId: doc.id }, { jobId: `kb-${doc.id}` });
    return mapDocumentToDto(doc);
  }

  async remove(user: AuthUser, id: string): Promise<void> {
    const { count } = await this.db.knowledgeDocument.deleteMany({
      where: { id, tenantId: user.tenantId },
    });
    if (count === 0) throw new AppException(ERRORS.knowledge.documentNotFound);
  }

  /** Teste ce que l'assistant retrouverait pour une question. */
  search(user: AuthUser, question: string): Promise<KnowledgeSearchResultDto[]> {
    return this.retrieval.search(user.tenantId, question);
  }
}
