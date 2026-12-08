/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_MESSAGE_ROUTES as R } from 'src/utils/constants/routes/conversation.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { SendMessageBodyDto } from '../dto/requests/send-message.dto';
import { MessageItemDto } from '../dto/responses/message.dto';
import { MessagesService } from '../services/messages.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Messages')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceMessageController {
  constructor(private readonly messages: MessagesService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: MessageItemDto, isArray: true })
  findAll(
    @CurrentUser() user: AuthUser,
    @Param('conversationId') conversationId: string,
  ): Promise<MessageItemDto[]> {
    return this.messages.findAll(user, conversationId);
  }

  @Post(R.SEND.path)
  @Permissions('conversations:reply')
  @HttpCode(R.SEND.status)
  @ResponseMessage(R.SEND.responseMessage)
  @SwaggerResponse({ ...R.SEND, type: MessageItemDto })
  send(
    @CurrentUser() user: AuthUser,
    @Param('conversationId') conversationId: string,
    @Body() dto: SendMessageBodyDto,
  ): Promise<MessageItemDto> {
    return this.messages.sendFromAgent(user, conversationId, dto);
  }
}
