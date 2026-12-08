/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import {
  MetaAuthorizeQueryDto,
  MetaCallbackBodyDto,
} from 'src/modules/channels/dto/requests/channel.dto';
import {
  AuthorizeUrlResponseDto,
  ChannelDto,
} from 'src/modules/channels/dto/responses/channel.dto';
import { WORKSPACE_META_ROUTES as R } from 'src/utils/constants/routes/channel.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { MetaOAuthService } from '../services/meta-oauth.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Integrations · Meta')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('channels:manage')
export class WorkspaceMetaController {
  constructor(private readonly meta: MetaOAuthService) {}

  @Get(R.AUTHORIZE.path)
  @HttpCode(R.AUTHORIZE.status)
  @ResponseMessage(R.AUTHORIZE.responseMessage)
  @SwaggerResponse({ ...R.AUTHORIZE, type: AuthorizeUrlResponseDto })
  authorize(
    @CurrentUser() user: AuthUser,
    @Query() query: MetaAuthorizeQueryDto,
  ): Promise<AuthorizeUrlResponseDto> {
    return this.meta.authorizeUrl(user, query.channel);
  }

  @Post(R.CALLBACK.path)
  @HttpCode(R.CALLBACK.status)
  @ResponseMessage(R.CALLBACK.responseMessage)
  @SwaggerResponse({ ...R.CALLBACK, type: ChannelDto, isArray: true })
  callback(@CurrentUser() user: AuthUser, @Body() dto: MetaCallbackBodyDto): Promise<ChannelDto[]> {
    return this.meta.callback(user, dto.code, dto.state);
  }
}
