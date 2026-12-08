/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { WorkspaceMemberController } from './controllers/workspace-member.controller';
import { WorkspaceMemberService } from './services/workspace-member.service';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({ controllers: [WorkspaceMemberController], providers: [WorkspaceMemberService] })
export class UsersModule {}
