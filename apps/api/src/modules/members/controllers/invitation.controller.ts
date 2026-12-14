/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, HttpCode, Post, Res } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Response } from 'express';
import { Public } from 'src/common/decorators/auth.decorator';
import { CurrentClient } from 'src/common/decorators/current-auth.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { TokenRequestDto } from 'src/modules/auth/dto/requests/token.dto';
import { SignedInWorkspaceResponseDto } from 'src/modules/auth/dto/responses/signed-in-workspace.dto';
import { AuthCookieService } from 'src/modules/auth/services/auth-cookie.service';
import { AUTH_THROTTLE } from 'src/utils/constants/auth.constant';
import { INVITATION_ROUTES } from 'src/utils/constants/routes/members.constant';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';
import { AcceptInvitationRequestDto } from '../dto/requests/accept-invitation.dto';
import { InvitationPreviewResponseDto } from '../dto/responses/invitation-preview.dto';
import { InvitationService } from '../services/invitation.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

/** Invitee side, before having an account. The token travels in the body, never in the URL. */
@ApiTags('Invitations')
@Controller(INVITATION_ROUTES.BASE)
@Public()
export class InvitationController {
  constructor(
    private readonly invitations: InvitationService,
    private readonly cookies: AuthCookieService,
  ) {}

  @Post(INVITATION_ROUTES.PREVIEW.path)
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(INVITATION_ROUTES.PREVIEW.status)
  @ResponseMessage(INVITATION_ROUTES.PREVIEW.responseMessage)
  @SwaggerResponse({
    ...INVITATION_ROUTES.PREVIEW,
    type: InvitationPreviewResponseDto,
  })
  preview(@Body() { token }: TokenRequestDto): Promise<InvitationPreviewResponseDto> {
    return this.invitations.preview(token);
  }

  @Post(INVITATION_ROUTES.ACCEPT.path)
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(INVITATION_ROUTES.ACCEPT.status)
  @ResponseMessage(INVITATION_ROUTES.ACCEPT.responseMessage)
  @SwaggerResponse({
    ...INVITATION_ROUTES.ACCEPT,
    type: SignedInWorkspaceResponseDto,
  })
  async accept(
    @Body() dto: AcceptInvitationRequestDto,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInWorkspaceResponseDto> {
    const { body, refresh } = await this.invitations.accept(dto, client);
    this.cookies.write(res, 'WORKSPACE', refresh.refreshToken, refresh.expiresAt);
    return body;
  }
}
