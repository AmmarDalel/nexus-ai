/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceConversationController } from './controllers/workspace-conversation.controller';
import { ConversationsService } from './services/conversations.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceConversationController],
  providers: [ConversationsService],
  exports: [ConversationsService],
})
export class ConversationsModule {}
