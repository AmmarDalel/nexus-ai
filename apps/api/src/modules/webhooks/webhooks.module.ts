/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ChannelsModule } from 'src/modules/channels/channels.module';
import { WebhookMetaController } from './controllers/webhook-meta.controller';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({ imports: [ChannelsModule], controllers: [WebhookMetaController] })
export class WebhooksModule {}
