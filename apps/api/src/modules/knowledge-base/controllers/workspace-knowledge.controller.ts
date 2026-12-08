/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_KNOWLEDGE_ROUTES as R } from 'src/utils/constants/routes/knowledge.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import {
  CreateKnowledgeDocumentBodyDto,
  SearchKnowledgeBodyDto,
} from '../dto/requests/knowledge.dto';
import {
  GetKnowledgeDocumentsResponseDto,
  KnowledgeDocumentDto,
  KnowledgeSearchResultDto,
} from '../dto/responses/knowledge.dto';
import { KnowledgeService } from '../services/knowledge.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Knowledge base')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('knowledge:manage')
export class WorkspaceKnowledgeController {
  constructor(private readonly knowledge: KnowledgeService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetKnowledgeDocumentsResponseDto })
  findAll(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.knowledge.findAll(user, query);
  }

  @Post(R.CREATE.path)
  @HttpCode(R.CREATE.status)
  @ResponseMessage(R.CREATE.responseMessage)
  @SwaggerResponse({ ...R.CREATE, type: KnowledgeDocumentDto })
  create(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateKnowledgeDocumentBodyDto,
  ): Promise<KnowledgeDocumentDto> {
    return this.knowledge.create(user, dto);
  }

  @Delete(R.REMOVE.path)
  @HttpCode(R.REMOVE.status)
  @ResponseMessage(R.REMOVE.responseMessage)
  @SwaggerResponse({ ...R.REMOVE })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.knowledge.remove(user, id);
  }

  @Post(R.SEARCH.path)
  @HttpCode(R.SEARCH.status)
  @ResponseMessage(R.SEARCH.responseMessage)
  @SwaggerResponse({ ...R.SEARCH, type: KnowledgeSearchResultDto, isArray: true })
  search(
    @CurrentUser() user: AuthUser,
    @Body() dto: SearchKnowledgeBodyDto,
  ): Promise<KnowledgeSearchResultDto[]> {
    return this.knowledge.search(user, dto.question);
  }
}
