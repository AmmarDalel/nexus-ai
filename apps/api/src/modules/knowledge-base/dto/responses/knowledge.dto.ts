/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { PaginatedResponseDto } from 'src/common/dto/pagination-response.dto';
import { DocumentSourceType, DocumentStatus } from 'src/utils/enums';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class KnowledgeDocumentDto {
  id: string;
  title: string;
  @ApiProperty({ enum: DocumentSourceType }) sourceType: DocumentSourceType;
  sourceUrl: string | null;
  @ApiProperty({ enum: DocumentStatus }) status: DocumentStatus;
  error: string | null;
  chunkCount: number;
  createdAt: string;
}

export class KnowledgeSearchResultDto {
  documentId: string;
  title: string;
  content: string;
  score: number;
}

export class GetKnowledgeDocumentsResponseDto extends PaginatedResponseDto(KnowledgeDocumentDto) {}
