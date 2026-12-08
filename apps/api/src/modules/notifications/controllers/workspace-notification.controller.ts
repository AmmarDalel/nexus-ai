/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get, HttpCode, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { PaginationQueryDto } from 'src/common/dto/pagination-query.dto';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_NOTIFICATION_ROUTES as R } from 'src/utils/constants/routes/notification.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { GetNotificationsResponseDto } from '../dto/responses/notification.dto';
import { NotificationsService } from '../services/notifications.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Notifications')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceNotificationController {
  constructor(private readonly notifications: NotificationsService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetNotificationsResponseDto })
  findAll(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.notifications.findAll(user, query);
  }

  @Post(R.MARK_ALL_READ.path)
  @HttpCode(R.MARK_ALL_READ.status)
  @ResponseMessage(R.MARK_ALL_READ.responseMessage)
  @SwaggerResponse({ ...R.MARK_ALL_READ })
  markAllRead(@CurrentUser() user: AuthUser): Promise<void> {
    return this.notifications.markAllRead(user);
  }

  @Patch(R.MARK_READ.path)
  @HttpCode(R.MARK_READ.status)
  @ResponseMessage(R.MARK_READ.responseMessage)
  @SwaggerResponse({ ...R.MARK_READ })
  markRead(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.notifications.markRead(user, id);
  }
}
