/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import type { MemberActivityItem, Paginated } from '@nexus/shared';
import { CurrentClient, CurrentUser } from 'src/common/decorators/current-auth.decorator';
import { RequirePermissions } from 'src/common/decorators/require-permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { WORKSPACE_MEMBER_ROUTES } from 'src/utils/constants/routes/members.constant';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { ChangeRoleRequestDto } from '../dto/requests/change-role.dto';
import { ListMembersRequestDto } from '../dto/requests/list-members.dto';
import { MemberActivityResponseDto } from '../dto/responses/member-activity.dto';
import { MembersSummaryResponseDto } from '../dto/responses/members-summary.dto';
import { WorkspaceMemberResponseDto } from '../dto/responses/workspace-member.dto';
import { WorkspaceMembersPageResponseDto } from '../dto/responses/workspace-members-page.dto';
import { MemberService } from '../services/member.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Workspace · Members')
@ApiBearerAuth()
@Controller(WORKSPACE_MEMBER_ROUTES.BASE)
@RequirePermissions('members:manage')
export class WorkspaceMemberController {
  constructor(private readonly members: MemberService) {}

  @Get(WORKSPACE_MEMBER_ROUTES.LIST.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.LIST.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.LIST,
    type: WorkspaceMembersPageResponseDto,
  })
  list(
    @CurrentUser() auth: WorkspaceAuth,
    @Query() query: ListMembersRequestDto,
  ): Promise<Paginated<WorkspaceMemberResponseDto>> {
    return this.members.list(auth, query);
  }

  // Declared before DETAIL: "summary" would otherwise be read as a member id.
  @Get(WORKSPACE_MEMBER_ROUTES.SUMMARY.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.SUMMARY.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.SUMMARY,
    type: MembersSummaryResponseDto,
  })
  summary(@CurrentUser() auth: WorkspaceAuth): Promise<MembersSummaryResponseDto> {
    return this.members.summary(auth);
  }

  @Get(WORKSPACE_MEMBER_ROUTES.DETAIL.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.DETAIL.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.DETAIL,
    type: WorkspaceMemberResponseDto,
  })
  findOne(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ): Promise<WorkspaceMemberResponseDto> {
    return this.members.findOne(auth, memberId);
  }

  @Get(WORKSPACE_MEMBER_ROUTES.ACTIVITY.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.ACTIVITY.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.ACTIVITY,
    type: MemberActivityResponseDto,
    isArray: true,
  })
  activity(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
  ): Promise<MemberActivityItem[]> {
    return this.members.activity(auth, memberId);
  }

  @Patch(WORKSPACE_MEMBER_ROUTES.CHANGE_ROLE.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.CHANGE_ROLE.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.CHANGE_ROLE,
    type: WorkspaceMemberResponseDto,
  })
  changeRole(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @Body() { role }: ChangeRoleRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    return this.members.changeRole(auth, memberId, role, client);
  }

  @Post(WORKSPACE_MEMBER_ROUTES.SUSPEND.path)
  @HttpCode(WORKSPACE_MEMBER_ROUTES.SUSPEND.status)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.SUSPEND.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.SUSPEND,
    type: WorkspaceMemberResponseDto,
  })
  suspend(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    return this.members.suspend(auth, memberId, client);
  }

  @Post(WORKSPACE_MEMBER_ROUTES.REACTIVATE.path)
  @HttpCode(WORKSPACE_MEMBER_ROUTES.REACTIVATE.status)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.REACTIVATE.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.REACTIVATE,
    type: WorkspaceMemberResponseDto,
  })
  reactivate(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @CurrentClient() client: ClientMeta,
  ): Promise<WorkspaceMemberResponseDto> {
    return this.members.reactivate(auth, memberId, client);
  }

  @Delete(WORKSPACE_MEMBER_ROUTES.REMOVE.path)
  @ResponseMessage(WORKSPACE_MEMBER_ROUTES.REMOVE.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_MEMBER_ROUTES.REMOVE,
  })
  remove(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('memberId', ParseUUIDPipe) memberId: string,
    @CurrentClient() client: ClientMeta,
  ): Promise<void> {
    return this.members.remove(auth, memberId, client);
  }
}
