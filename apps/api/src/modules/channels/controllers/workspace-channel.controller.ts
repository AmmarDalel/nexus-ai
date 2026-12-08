/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Delete, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_CHANNEL_ROUTES as R } from 'src/utils/constants/routes/channel.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { CreateWebChatBodyDto } from '../dto/requests/channel.dto';
import { ChannelDto } from '../dto/responses/channel.dto';
import { ChannelsService } from '../services/channels.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Channels')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceChannelController {
  constructor(private readonly channels: ChannelsService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: ChannelDto, isArray: true })
  findAll(@CurrentUser() user: AuthUser): Promise<ChannelDto[]> {
    return this.channels.findAll(user);
  }

  @Post(R.CREATE_WEB_CHAT.path)
  @Permissions('channels:manage')
  @HttpCode(R.CREATE_WEB_CHAT.status)
  @ResponseMessage(R.CREATE_WEB_CHAT.responseMessage)
  @SwaggerResponse({ ...R.CREATE_WEB_CHAT, type: ChannelDto })
  createWebChat(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateWebChatBodyDto,
  ): Promise<ChannelDto> {
    return this.channels.createWebChat(user, dto.displayName);
  }

  @Delete(R.DISCONNECT.path)
  @Permissions('channels:manage')
  @HttpCode(R.DISCONNECT.status)
  @ResponseMessage(R.DISCONNECT.responseMessage)
  @SwaggerResponse({ ...R.DISCONNECT })
  disconnect(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.channels.disconnect(user, id);
  }
}
