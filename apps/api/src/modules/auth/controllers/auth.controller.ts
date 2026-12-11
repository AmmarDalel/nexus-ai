/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Patch, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { Public } from 'src/common/decorators/auth.decorator';
import { CurrentClient, CurrentUser } from 'src/common/decorators/current-auth.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { TrustedOriginGuard } from 'src/common/guards/trusted-origin.guard';
import { AUTH_COOKIES, AUTH_THROTTLE } from 'src/utils/constants/auth.constant';
import { AUTH_ROUTES } from 'src/utils/constants/routes/auth.constant';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { ChangePasswordRequestDto } from '../dto/requests/change-password.dto';
import { EmailRequestDto } from '../dto/requests/email.dto';
import { ResetPasswordRequestDto } from '../dto/requests/reset-password.dto';
import { SignInRequestDto } from '../dto/requests/sign-in.dto';
import { SignUpRequestDto } from '../dto/requests/sign-up.dto';
import { TokenRequestDto } from '../dto/requests/token.dto';
import { SignedInWorkspaceResponseDto } from '../dto/responses/signed-in-workspace.dto';
import { PasswordResetResponseDto } from '../dto/responses/password-reset.dto';
import { SignUpResponseDto } from '../dto/responses/sign-up.dto';
import { WorkspaceSessionResponseDto } from '../dto/responses/workspace-session.dto';
import { AuthCookieService } from '../services/auth-cookie.service';
import { AuthService } from '../services/auth.service';
import { SignUpService } from '../services/sign-up.service';
import type { IssuedWorkspaceSignIn } from '../services/workspace-sign-in.service';
import { WorkspaceSessionService } from '../services/workspace-session.service';
import { WorkspaceSignInService } from '../services/workspace-sign-in.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Auth')
@Controller(AUTH_ROUTES.BASE)
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly signUps: SignUpService,
    private readonly signIns: WorkspaceSignInService,
    private readonly sessions: WorkspaceSessionService,
    private readonly cookies: AuthCookieService,
  ) {}

  /* ------------------------------- Sign-up -------------------------------- */

  @Post(AUTH_ROUTES.SIGN_UP.path)
  @Public()
  @Throttle(AUTH_THROTTLE.SIGN_UP)
  @HttpCode(AUTH_ROUTES.SIGN_UP.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_UP.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.SIGN_UP,
    type: SignUpResponseDto,
  })
  signUp(@Body() dto: SignUpRequestDto): Promise<SignUpResponseDto> {
    return this.signUps.request(dto);
  }

  @Post(AUTH_ROUTES.VERIFY_EMAIL.path)
  @Public()
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(AUTH_ROUTES.VERIFY_EMAIL.status)
  @ResponseMessage(AUTH_ROUTES.VERIFY_EMAIL.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.VERIFY_EMAIL,
    type: SignedInWorkspaceResponseDto,
  })
  async verifyEmail(
    @Body() { token }: TokenRequestDto,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInWorkspaceResponseDto> {
    return this.withCookie(res, await this.signUps.confirm(token, client));
  }

  @Post(AUTH_ROUTES.RESEND_VERIFICATION.path)
  @Public()
  @Throttle(AUTH_THROTTLE.EMAIL)
  @HttpCode(AUTH_ROUTES.RESEND_VERIFICATION.status)
  @ResponseMessage(AUTH_ROUTES.RESEND_VERIFICATION.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.RESEND_VERIFICATION,
  })
  resendVerification(@Body() { email }: EmailRequestDto): Promise<void> {
    return this.signUps.resend(email);
  }

  /* ------------------------------- Session -------------------------------- */

  @Post(AUTH_ROUTES.SIGN_IN.path)
  @Public()
  @Throttle(AUTH_THROTTLE.SIGN_IN)
  @HttpCode(AUTH_ROUTES.SIGN_IN.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_IN.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.SIGN_IN,
    type: SignedInWorkspaceResponseDto,
  })
  async signIn(
    @Body() dto: SignInRequestDto,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInWorkspaceResponseDto> {
    return this.withCookie(res, await this.auth.signIn(dto, client));
  }

  @Post(AUTH_ROUTES.REFRESH.path)
  @Public()
  @UseGuards(TrustedOriginGuard)
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(AUTH_ROUTES.REFRESH.status)
  @ApiCookieAuth(AUTH_COOKIES.WORKSPACE.name)
  @ResponseMessage(AUTH_ROUTES.REFRESH.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.REFRESH,
    type: SignedInWorkspaceResponseDto,
  })
  async refresh(
    @Req() req: Request,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignedInWorkspaceResponseDto> {
    const issued = await this.signIns.refresh(this.cookies.read(req, 'WORKSPACE'), client);
    return this.withCookie(res, issued);
  }

  @Post(AUTH_ROUTES.SIGN_OUT.path)
  @Public()
  @UseGuards(TrustedOriginGuard)
  @HttpCode(AUTH_ROUTES.SIGN_OUT.status)
  @ApiCookieAuth(AUTH_COOKIES.WORKSPACE.name)
  @ResponseMessage(AUTH_ROUTES.SIGN_OUT.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.SIGN_OUT,
  })
  async signOut(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    await this.sessions.revokeByToken(this.cookies.read(req, 'WORKSPACE'));
    this.cookies.clear(res, 'WORKSPACE');
  }

  @Post(AUTH_ROUTES.SIGN_OUT_ALL.path)
  @ApiBearerAuth()
  @HttpCode(AUTH_ROUTES.SIGN_OUT_ALL.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_OUT_ALL.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.SIGN_OUT_ALL,
  })
  async signOutAll(
    @CurrentUser() auth: WorkspaceAuth,
    @CurrentClient() client: ClientMeta,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.signOutEverywhere(auth, client);
    this.cookies.clear(res, 'WORKSPACE');
  }

  @Get(AUTH_ROUTES.ME.path)
  @ApiBearerAuth()
  @ResponseMessage(AUTH_ROUTES.ME.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.ME,
    type: WorkspaceSessionResponseDto,
  })
  me(@CurrentUser() auth: WorkspaceAuth): Promise<WorkspaceSessionResponseDto> {
    return this.auth.me(auth);
  }

  /* ------------------------------ Passwords ------------------------------- */

  @Post(AUTH_ROUTES.FORGOT_PASSWORD.path)
  @Public()
  @Throttle(AUTH_THROTTLE.EMAIL)
  @HttpCode(AUTH_ROUTES.FORGOT_PASSWORD.status)
  @ResponseMessage(AUTH_ROUTES.FORGOT_PASSWORD.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.FORGOT_PASSWORD,
  })
  forgotPassword(@Body() { email }: EmailRequestDto): Promise<void> {
    return this.auth.forgotPassword(email);
  }

  @Post(AUTH_ROUTES.RESET_PASSWORD.path)
  @Public()
  @Throttle(AUTH_THROTTLE.TOKEN)
  @HttpCode(AUTH_ROUTES.RESET_PASSWORD.status)
  @ResponseMessage(AUTH_ROUTES.RESET_PASSWORD.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.RESET_PASSWORD,
    type: PasswordResetResponseDto,
  })
  resetPassword(
    @Body() dto: ResetPasswordRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<PasswordResetResponseDto> {
    return this.auth.resetPassword(dto, client);
  }

  @Patch(AUTH_ROUTES.CHANGE_PASSWORD.path)
  @ApiBearerAuth()
  @Throttle(AUTH_THROTTLE.SIGN_IN)
  @ResponseMessage(AUTH_ROUTES.CHANGE_PASSWORD.responseMessage)
  @SwaggerResponse({
    ...AUTH_ROUTES.CHANGE_PASSWORD,
  })
  changePassword(
    @CurrentUser() auth: WorkspaceAuth,
    @Body() dto: ChangePasswordRequestDto,
    @CurrentClient() client: ClientMeta,
  ): Promise<void> {
    return this.auth.changePassword(auth, dto, client);
  }

  /** The refresh token only ever travels in the httpOnly cookie, never in the body. */
  private withCookie(res: Response, { body, refresh }: IssuedWorkspaceSignIn) {
    this.cookies.write(res, 'WORKSPACE', refresh.refreshToken, refresh.expiresAt);
    return body;
  }
}
