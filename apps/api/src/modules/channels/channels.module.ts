/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { PublicWidgetController } from './controllers/public-widget.controller';
import { WorkspaceChannelController } from './controllers/workspace-channel.controller';
import { ChannelRegistry } from './services/channel.registry';
import { ChannelsService } from './services/channels.service';
import { InboundQueueService } from './services/inbound-queue.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceChannelController, PublicWidgetController],
  providers: [ChannelRegistry, ChannelsService, InboundQueueService],
  exports: [ChannelRegistry, ChannelsService, InboundQueueService],
})
export class ChannelsModule {}
