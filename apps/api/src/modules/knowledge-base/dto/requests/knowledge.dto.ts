/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */
import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString, IsUrl, MaxLength, MinLength, ValidateIf } from 'class-validator';

/* -------------------------------------------------------------------------- */
/*                                    DTO                                     */
/* -------------------------------------------------------------------------- */
export class CreateKnowledgeDocumentBodyDto {
  @ApiProperty({ enum: ['URL', 'TEXT'] }) @IsIn(['URL', 'TEXT']) sourceType: 'URL' | 'TEXT';
  @IsString() @MinLength(1) @MaxLength(200) title: string;
  /** Page à indexer (sourceType = URL) */
  @ValidateIf((o: CreateKnowledgeDocumentBodyDto) => o.sourceType === 'URL') @IsUrl() url?: string;
  /** Texte à indexer (sourceType = TEXT) */
  @ValidateIf((o: CreateKnowledgeDocumentBodyDto) => o.sourceType === 'TEXT')
  @IsString()
  @MinLength(1)
  @MaxLength(200_000)
  content?: string;
}

export class SearchKnowledgeBodyDto {
  @IsString() @MinLength(3) @MaxLength(500) question: string;
}
