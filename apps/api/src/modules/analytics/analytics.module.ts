/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { PlatformAnalyticsController } from './controllers/platform-analytics.controller';
import { WorkspaceAnalyticsController } from './controllers/workspace-analytics.controller';
import { PlatformAnalyticsService } from './services/platform-analytics.service';
import { WorkspaceAnalyticsService } from './services/workspace-analytics.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceAnalyticsController, PlatformAnalyticsController],
  providers: [WorkspaceAnalyticsService, PlatformAnalyticsService],
})
export class AnalyticsModule {}
