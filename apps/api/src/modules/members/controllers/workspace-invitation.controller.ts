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
  Post,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentClient, CurrentUser } from 'src/common/decorators/current-auth.decorator';
import { RequirePermissions } from 'src/common/decorators/require-permissions.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { AUTH_THROTTLE } from 'src/utils/constants/auth.constant';
import { WORKSPACE_INVITATION_ROUTES } from 'src/utils/constants/routes/members.constant';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { InviteMemberRequestDto } from '../dto/requests/invite-member.dto';
import { PendingInvitationResponseDto } from '../dto/responses/pending-invitation.dto';
import { InvitationService } from '../services/invitation.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Workspace · Invitations')
@ApiBearerAuth()
@Controller(WORKSPACE_INVITATION_ROUTES.BASE)
@RequirePermissions('members:manage')
export class WorkspaceInvitationController {
  constructor(private readonly invitations: InvitationService) {}

  @Get(WORKSPACE_INVITATION_ROUTES.LIST.path)
  @ResponseMessage(WORKSPACE_INVITATION_ROUTES.LIST.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_INVITATION_ROUTES.LIST,
    type: PendingInvitationResponseDto,
    isArray: true,
  })
  list(@CurrentUser() auth: WorkspaceAuth): Promise<PendingInvitationResponseDto[]> {
    return this.invitations.listPending(auth);
  }

  @Post(WORKSPACE_INVITATION_ROUTES.CREATE.path)
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(WORKSPACE_INVITATION_ROUTES.CREATE.status)
  @ResponseMessage(WORKSPACE_INVITATION_ROUTES.CREATE.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_INVITATION_ROUTES.CREATE,
    type: PendingInvitationResponseDto,
  })
  invite(
    @CurrentUser() auth: WorkspaceAuth,
    @Body() dto: InviteMemberRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<PendingInvitationResponseDto> {
    return this.invitations.invite(auth, dto, client);
  }

  @Post(WORKSPACE_INVITATION_ROUTES.RESEND.path)
  @Throttle(AUTH_THROTTLE.EMAIL)
  @HttpCode(WORKSPACE_INVITATION_ROUTES.RESEND.status)
  @ResponseMessage(WORKSPACE_INVITATION_ROUTES.RESEND.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_INVITATION_ROUTES.RESEND,
    type: PendingInvitationResponseDto,
  })
  resend(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('invitationId', ParseUUIDPipe) invitationId: string,
  ): Promise<PendingInvitationResponseDto> {
    return this.invitations.resend(auth, invitationId);
  }

  @Delete(WORKSPACE_INVITATION_ROUTES.REVOKE.path)
  @ResponseMessage(WORKSPACE_INVITATION_ROUTES.REVOKE.responseMessage)
  @SwaggerResponse({
    ...WORKSPACE_INVITATION_ROUTES.REVOKE,
  })
  revoke(
    @CurrentUser() auth: WorkspaceAuth,
    @Param('invitationId', ParseUUIDPipe) invitationId: string,
    @CurrentClient() client: ClientMeta,
  ): Promise<void> {
    return this.invitations.revoke(auth, invitationId, client);
  }
}
