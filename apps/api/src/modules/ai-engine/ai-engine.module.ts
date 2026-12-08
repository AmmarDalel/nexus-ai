/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ConversationsModule } from 'src/modules/conversations/conversations.module';
import { KnowledgeBaseModule } from 'src/modules/knowledge-base/knowledge-base.module';
import { MessagesModule } from 'src/modules/messages/messages.module';
import { PlatformAiProviderController } from './controllers/platform-ai-provider.controller';
import { WorkspaceAssistantController } from './controllers/workspace-assistant.controller';
import { WorkspaceCopilotController } from './controllers/workspace-copilot.controller';
import { AiReplyProcessor } from './processors/ai-reply.processor';
import { AiUsageService } from './services/ai-usage.service';
import { AssistantService } from './services/assistant.service';
import { CopilotService } from './services/copilot.service';
import { LlmProviderService } from './services/llm-provider.service';
import { PlatformAiProviderService } from './services/platform-ai-provider.service';
import { ReplyGraphService } from './services/reply-graph.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [KnowledgeBaseModule, MessagesModule, ConversationsModule],
  controllers: [
    WorkspaceAssistantController,
    WorkspaceCopilotController,
    PlatformAiProviderController,
  ],
  providers: [
    LlmProviderService,
    AiUsageService,
    ReplyGraphService,
    AssistantService,
    CopilotService,
    PlatformAiProviderService,
    AiReplyProcessor,
  ],
})
export class AIEngineModule {}
