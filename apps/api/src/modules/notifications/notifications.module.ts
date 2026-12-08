/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceNotificationController } from './controllers/workspace-notification.controller';
import { NotificationsListener } from './listeners/notifications.listener';
import { NotificationsService } from './services/notifications.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceNotificationController],
  providers: [NotificationsService, NotificationsListener],
  exports: [NotificationsService],
})
export class NotificationsModule {}
