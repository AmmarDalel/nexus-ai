/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Permissions } from 'src/common/decorators/permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_MEMBER_ROUTES as R } from 'src/utils/constants/routes/member.constant';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import { InviteMembersBodyDto, UpdateMemberBodyDto } from '../dto/requests/member.dto';
import {
  GetMembersResponseDto,
  InviteMembersResponseDto,
  MemberItemDto,
} from '../dto/responses/member.dto';
import { WorkspaceMemberService } from '../services/workspace-member.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Members')
@ApiBearerAuth('workspace')
@Controller(R.BASE)
export class WorkspaceMemberController {
  constructor(private readonly members: WorkspaceMemberService) {}

  @Get(R.FIND_ALL.path)
  @HttpCode(R.FIND_ALL.status)
  @ResponseMessage(R.FIND_ALL.responseMessage)
  @SwaggerResponse({ ...R.FIND_ALL, type: GetMembersResponseDto })
  findAll(@CurrentUser() user: AuthUser): Promise<GetMembersResponseDto> {
    return this.members.findAll(user);
  }

  @Post(R.INVITE.path)
  @Permissions('members:manage')
  @HttpCode(R.INVITE.status)
  @ResponseMessage(R.INVITE.responseMessage)
  @SwaggerResponse({ ...R.INVITE, type: InviteMembersResponseDto })
  invite(
    @CurrentUser() user: AuthUser,
    @Body() dto: InviteMembersBodyDto,
  ): Promise<InviteMembersResponseDto> {
    return this.members.invite(user, dto);
  }

  @Delete(R.REVOKE_INVITATION.path)
  @Permissions('members:manage')
  @HttpCode(R.REVOKE_INVITATION.status)
  @ResponseMessage(R.REVOKE_INVITATION.responseMessage)
  @SwaggerResponse({ ...R.REVOKE_INVITATION })
  revokeInvitation(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.members.revokeInvitation(user, id);
  }

  @Patch(R.UPDATE.path)
  @Permissions('members:manage')
  @HttpCode(R.UPDATE.status)
  @ResponseMessage(R.UPDATE.responseMessage)
  @SwaggerResponse({ ...R.UPDATE, type: MemberItemDto })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateMemberBodyDto,
  ): Promise<MemberItemDto> {
    return this.members.update(user, id, dto);
  }

  @Delete(R.REMOVE.path)
  @Permissions('members:manage')
  @HttpCode(R.REMOVE.status)
  @ResponseMessage(R.REMOVE.responseMessage)
  @SwaggerResponse({ ...R.REMOVE })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string): Promise<void> {
    return this.members.remove(user, id);
  }
}
