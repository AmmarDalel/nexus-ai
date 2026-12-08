/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { PlatformTenantController } from './controllers/platform-tenant.controller';
import { WorkspaceTenantController } from './controllers/workspace-tenant.controller';
import { PlatformTenantService } from './services/platform-tenant.service';
import { WorkspaceTenantService } from './services/workspace-tenant.service';
import { TrialExpirationTask } from './tasks/trial-expiration.task';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceTenantController, PlatformTenantController],
  providers: [WorkspaceTenantService, PlatformTenantService, TrialExpirationTask],
})
export class TenantsModule {}
