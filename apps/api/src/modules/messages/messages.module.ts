/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ChannelsModule } from 'src/modules/channels/channels.module';
import { ContactsModule } from 'src/modules/contacts/contacts.module';
import { ConversationsModule } from 'src/modules/conversations/conversations.module';
import { WorkspaceMessageController } from './controllers/workspace-message.controller';
import { InboundProcessor } from './processors/inbound.processor';
import { OutboundProcessor } from './processors/outbound.processor';
import { MessagesService } from './services/messages.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [ChannelsModule, ContactsModule, ConversationsModule],
  controllers: [WorkspaceMessageController],
  providers: [MessagesService, InboundProcessor, OutboundProcessor],
  exports: [MessagesService],
})
export class MessagesModule {}
