/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_CONVERSATION_ROUTES as R } from 'src/utils/constants/routes/conversation.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import {
  GetConversationsQueryDto,
  UpdateConversationBodyDto,
} from '../dto/requests/conversation.dto';
import {
  ConversationDetailDto,
  GetConversationsResponseDto,
} from '../dto/responses/conversation.dto';
import { ConversationsService } from '../services/conversations.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

/** Le périmètre (tout / équipe / affectées) est appliqué par le service selon le rôle. */
@ApiTags('Conversations')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceConversationController {
  constructor(private readonly conversations: ConversationsService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetConversationsResponseDto })
  findAll(@CurrentUser() user: AuthUser, @Query() query: GetConversationsQueryDto) {
    return this.conversations.findAll(user, query);
  }

  @Get(R.FIND_ONE.path)
  @HttpCode(R.FIND_ONE.status)
  @ResponseMessage(R.FIND_ONE.responseMessage)
  @SwaggerResponse({ ...R.FIND_ONE, type: ConversationDetailDto })
  findOne(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<ConversationDetailDto> {
    return this.conversations.findOne(user, id);
  }

  @Patch(R.UPDATE.path)
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: ConversationDetailDto })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateConversationBodyDto,
  ): Promise<ConversationDetailDto> {
    return this.conversations.update(user, id, dto);
  }
}
