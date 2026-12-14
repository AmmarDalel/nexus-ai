/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { PlatformRoute, Public } from 'src/common/decorators/auth.decorator';
import { CurrentClient, CurrentPlatformAdmin } from 'src/common/decorators/current-auth.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { TrustedOriginGuard } from 'src/common/guards/trusted-origin.guard';
import { AUTH_COOKIES, AUTH_THROTTLE } from 'src/utils/constants/auth.constant';
import { PLATFORM_AUTH_ROUTES } from 'src/utils/constants/routes/platform-auth.constant';
import type { ClientMeta, PlatformAuth } from 'src/utils/interfaces/auth.interface';
import { SignInRequestDto } from '../dto/requests/sign-in.dto';
import { VerifyPlatformCodeRequestDto } from '../dto/requests/verify-platform-code.dto';
import { PlatformAdminProfileResponseDto } from '../dto/responses/platform-admin-profile.dto';
import { PlatformSignInChallengeResponseDto } from '../dto/responses/platform-sign-in-challenge.dto';
import { SignedInPlatformResponseDto } from '../dto/responses/signed-in-platform.dto';
import { AuthCookieService } from '../services/auth-cookie.service';
import { type IssuedPlatformSignIn, PlatformAuthService } from '../services/platform-auth.service';
import { PlatformSessionService } from '../services/platform-session.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · Auth')
@Controller(PLATFORM_AUTH_ROUTES.BASE)
@PlatformRoute()
export class PlatformAuthController {
  constructor(
    private readonly auth: PlatformAuthService,
    private readonly sessions: PlatformSessionService,
    private readonly cookies: AuthCookieService,
  ) {}

  @Post(PLATFORM_AUTH_ROUTES.SIGN_IN.path)
  @Public()
  @Throttle(AUTH_THROTTLE.SIGN_IN)
  @HttpCode(PLATFORM_AUTH_ROUTES.SIGN_IN.status)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.SIGN_IN.responseMessage)
  @SwaggerResponse({
    ...PLATFORM_AUTH_ROUTES.SIGN_IN,
    type: PlatformSignInChallengeResponseDto,
  })
  signIn(
    @Body() dto: SignInRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<PlatformSignInChallengeResponseDto> {
    return this.auth.signIn(dto, client);
  }

  @Post(PLATFORM_AUTH_ROUTES.VERIFY_CODE.path)
  @Public()
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(PLATFORM_AUTH_ROUTES.VERIFY_CODE.status)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.VERIFY_CODE.responseMessage)
  @SwaggerResponse({
    ...PLATFORM_AUTH_ROUTES.VERIFY_CODE,
    type: SignedInPlatformResponseDto,
  })
  async verifyCode(
    @Body() dto: VerifyPlatformCodeRequestDto,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInPlatformResponseDto> {
    return this.withCookie(res, await this.auth.verifyCode(dto, client));
  }

  @Post(PLATFORM_AUTH_ROUTES.REFRESH.path)
  @Public()
  @UseGuards(TrustedOriginGuard)
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(PLATFORM_AUTH_ROUTES.REFRESH.status)
  @ApiCookieAuth(AUTH_COOKIES.PLATFORM.name)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.REFRESH.responseMessage)
  @SwaggerResponse({
    ...PLATFORM_AUTH_ROUTES.REFRESH,
    type: SignedInPlatformResponseDto,
  })
  async refresh(
    @Req() req: Request,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInPlatformResponseDto> {
    const issued = await this.auth.refresh(this.cookies.read(req, 'PLATFORM'), client);
    return this.withCookie(res, issued);
  }

  @Post(PLATFORM_AUTH_ROUTES.SIGN_OUT.path)
  @Public()
  @UseGuards(TrustedOriginGuard)
  @HttpCode(PLATFORM_AUTH_ROUTES.SIGN_OUT.status)
  @ApiCookieAuth(AUTH_COOKIES.PLATFORM.name)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.SIGN_OUT.responseMessage)
  @SwaggerResponse({
    ...PLATFORM_AUTH_ROUTES.SIGN_OUT,
  })
  async signOut(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.sessions.revokeByToken(this.cookies.read(req, 'PLATFORM'));
    this.cookies.clear(res, 'PLATFORM');
  }

  @Get(PLATFORM_AUTH_ROUTES.ME.path)
  @ApiBearerAuth()
  @ResponseMessage(PLATFORM_AUTH_ROUTES.ME.responseMessage)
  @SwaggerResponse({
    ...PLATFORM_AUTH_ROUTES.ME,
    type: PlatformAdminProfileResponseDto,
  })
  me(@CurrentPlatformAdmin() auth: PlatformAuth): Promise<PlatformAdminProfileResponseDto> {
    return this.auth.me(auth);
  }

  private withCookie(res: Response, { body, refresh }: IssuedPlatformSignIn) {
    this.cookies.write(res, 'PLATFORM', refresh.refreshToken, refresh.expiresAt);
    return body;
  }
}
