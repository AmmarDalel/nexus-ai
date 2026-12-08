/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_ANALYTICS_ROUTES as R } from 'src/utils/constants/routes/analytics.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { AnalyticsRangeQueryDto } from '../dto/requests/analytics.dto';
import { WorkspaceAnalyticsDto } from '../dto/responses/analytics.dto';
import { WorkspaceAnalyticsService } from '../services/workspace-analytics.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Analytics')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
@Permissions('analytics:read')
export class WorkspaceAnalyticsController {
  constructor(private readonly analytics: WorkspaceAnalyticsService) {}

  @Get(R.OVERVIEW.path)
  @HttpCode(R.OVERVIEW.status)
  @ResponseMessage(R.OVERVIEW.responseMessage)
  @SwaggerResponse({ ...R.OVERVIEW, type: WorkspaceAnalyticsDto })
  overview(
    @CurrentUser() user: AuthUser,
    @Query() query: AnalyticsRangeQueryDto,
  ): Promise<WorkspaceAnalyticsDto> {
    return this.analytics.overview(user, query);
  }
}
