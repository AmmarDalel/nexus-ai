import { Module } from '@nestjs/common';
import { AuthModule } from 'src/modules/auth/auth.module';
import { InvitationController } from './controllers/invitation.controller';
import { WorkspaceInvitationController } from './controllers/workspace-invitation.controller';
import { WorkspaceMemberController } from './controllers/workspace-member.controller';
import { InvitationService } from './services/invitation.service';
import { MemberService } from './services/member.service';

/** Team of a workspace: members, roles, suspensions, removals, invitations. */
@Module({
  imports: [AuthModule],
  controllers: [WorkspaceMemberController, WorkspaceInvitationController, InvitationController],
  providers: [MemberService, InvitationService],
})
export class MembersModule {}
