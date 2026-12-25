/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceController } from './controllers/workspace.controller';
import { LogoImageService } from './services/logo-image.service';
import { WorkspaceService } from './services/workspace.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

/** Company settings of a workspace: identity, logo, general information, subscription status. */
@Module({
  controllers: [WorkspaceController],
  providers: [WorkspaceService, LogoImageService],
})
export class WorkspaceModule {}
