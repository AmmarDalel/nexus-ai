/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Controller, Get, HttpCode, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PlatformRoute } from 'src/common/decorators/platform-route.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { PLATFORM_ANALYTICS_ROUTES as R } from 'src/utils/constants/routes/analytics.constant';
import { AnalyticsRangeQueryDto } from '../dto/requests/analytics.dto';
import { AiUsageRowDto, PlatformOverviewDto } from '../dto/responses/analytics.dto';
import { PlatformAnalyticsService } from '../services/platform-analytics.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · Analytics')
@Controller(R.BASE)
@PlatformRoute()
export class PlatformAnalyticsController {
  constructor(private readonly analytics: PlatformAnalyticsService) {}

  @Get(R.OVERVIEW.path)
  @HttpCode(R.OVERVIEW.status)
  @ResponseMessage(R.OVERVIEW.responseMessage)
  @SwaggerResponse({ ...R.OVERVIEW, type: PlatformOverviewDto })
  overview(): Promise<PlatformOverviewDto> {
    return this.analytics.overview();
  }

  @Get(R.AI_USAGE.path)
  @HttpCode(R.AI_USAGE.status)
  @ResponseMessage(R.AI_USAGE.responseMessage)
  @SwaggerResponse({ ...R.AI_USAGE, type: AiUsageRowDto, isArray: true })
  aiUsage(@Query() query: AnalyticsRangeQueryDto): Promise<AiUsageRowDto[]> {
    return this.analytics.aiUsage(query);
  }
}
