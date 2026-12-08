/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ChannelsModule } from 'src/modules/channels/channels.module';
import { WorkspaceMetaController } from './controllers/workspace-meta.controller';
import { MetaOAuthService } from './services/meta-oauth.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [ChannelsModule],
  controllers: [WorkspaceMetaController],
  providers: [MetaOAuthService],
})
export class IntegrationsModule {}
