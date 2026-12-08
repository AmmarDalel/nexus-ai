/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { ConversationsModule } from 'src/modules/conversations/conversations.module';
import { WorkspaceAutomationController } from './controllers/workspace-automation.controller';
import { AutomationDispatcherListener } from './listeners/automation-dispatcher.listener';
import { AutomationProcessor } from './processors/automation.processor';
import { AutomationService } from './services/automation.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [ConversationsModule],
  controllers: [WorkspaceAutomationController],
  providers: [AutomationService, AutomationDispatcherListener, AutomationProcessor],
})
export class AutomationModule {}
