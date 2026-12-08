/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceContactController } from './controllers/workspace-contact.controller';
import { ContactsService } from './services/contacts.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  controllers: [WorkspaceContactController],
  providers: [ContactsService],
  exports: [ContactsService],
})
export class ContactsModule {}
