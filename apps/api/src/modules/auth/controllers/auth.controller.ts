/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Param, Post, Req, Res, UseGuards } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { CurrentRefreshUser, CurrentUser } from 'src/common/decorators/current-user.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { LocalAuthGuard } from 'src/common/guards/local-auth.guard';
import { RefreshTokenGuard } from 'src/common/guards/refresh-token.guard';
import { DEVICE_COOKIE, REFRESH_TOKEN_COOKIE } from 'src/utils/constants/app-security.constant';
import { AUTH_ROUTES } from 'src/utils/constants/routes/auth.constant';
import {
  clientMeta,
  deviceCookieOptions,
  refreshCookieOptions,
} from 'src/utils/helpers/auth.helper';
import type {
  AuthUser,
  RefreshTokenPayload,
  RefreshUser,
} from 'src/utils/interfaces/auth-user.interface';
import type { User } from 'src/utils/types';
import { AcceptInvitationBodyDto } from '../dto/requests/accept-invitation.dto';
import { EmailBodyDto } from '../dto/requests/email.dto';
import { ResetPasswordBodyDto } from '../dto/requests/reset-password.dto';
import { SignInBodyDto } from '../dto/requests/sign-in.dto';
import { SignUpBodyDto } from '../dto/requests/sign-up.dto';
import { TokenBodyDto } from '../dto/requests/token.dto';
import { VerifyEmailBodyDto } from '../dto/requests/verify-email.dto';
import {
  AccessTokenResponseDto,
  AuthenticatedResponseDto,
  InvitationResponseDto,
  MaskedEmailResponseDto,
  SignInResponseDto,
  WorkspaceSessionDto,
} from '../dto/responses/session.dto';
import { AuthService } from '../services/auth.service';
import { type IssuedSession, SessionService } from '../services/session.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Auth')
@Controller(AUTH_ROUTES.BASE)
@Throttle({ default: { ttl: 60_000, limit: 10 } })
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly sessions: SessionService,
    private readonly config: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  @Public()
  @Post(AUTH_ROUTES.SIGN_UP.path)
  @HttpCode(AUTH_ROUTES.SIGN_UP.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_UP.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.SIGN_UP, type: MaskedEmailResponseDto })
  signUp(@Body() dto: SignUpBodyDto): Promise<MaskedEmailResponseDto> {
    return this.auth.signUp(dto);
  }

  @Public()
  @Post(AUTH_ROUTES.VERIFY_EMAIL.path)
  @HttpCode(AUTH_ROUTES.VERIFY_EMAIL.status)
  @ResponseMessage(AUTH_ROUTES.VERIFY_EMAIL.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.VERIFY_EMAIL, type: AuthenticatedResponseDto })
  async verifyEmail(
    @Body() dto: VerifyEmailBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authenticated(res, await this.auth.verifyEmail(dto, clientMeta(req)));
  }

  @Public()
  @Post(AUTH_ROUTES.RESEND_VERIFICATION.path)
  @HttpCode(AUTH_ROUTES.RESEND_VERIFICATION.status)
  @ResponseMessage(AUTH_ROUTES.RESEND_VERIFICATION.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.RESEND_VERIFICATION, type: MaskedEmailResponseDto })
  resendVerification(@Body() dto: EmailBodyDto): Promise<MaskedEmailResponseDto> {
    return this.auth.resendVerification(dto.email);
  }

  @Public()
  @UseGuards(LocalAuthGuard)
  @Post(AUTH_ROUTES.SIGN_IN.path)
  @HttpCode(AUTH_ROUTES.SIGN_IN.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_IN.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.SIGN_IN, type: SignInResponseDto })
  async signIn(
    @Body() _dto: SignInBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SignInResponseDto> {
    const outcome = await this.auth.signIn(req.user as User, clientMeta(req));
    if ('linkSent' in outcome) {
      return {
        status: 'LOGIN_LINK_SENT',
        maskedEmail: outcome.maskedEmail,
        expiresInSeconds: AuthService.LINK_TTL_SECONDS,
      };
    }
    return this.authenticated(res, outcome);
  }

  @Public()
  @Post(AUTH_ROUTES.CONFIRM_SIGN_IN.path)
  @HttpCode(AUTH_ROUTES.CONFIRM_SIGN_IN.status)
  @ResponseMessage(AUTH_ROUTES.CONFIRM_SIGN_IN.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.CONFIRM_SIGN_IN, type: AuthenticatedResponseDto })
  async confirmSignIn(
    @Body() dto: TokenBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authenticated(res, await this.auth.confirmSignIn(dto.token, clientMeta(req)));
  }

  @Public()
  @UseGuards(RefreshTokenGuard)
  @Post(AUTH_ROUTES.REFRESH_TOKENS.path)
  @HttpCode(AUTH_ROUTES.REFRESH_TOKENS.status)
  @ResponseMessage(AUTH_ROUTES.REFRESH_TOKENS.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.REFRESH_TOKENS, type: AccessTokenResponseDto })
  async refreshTokens(
    @CurrentRefreshUser() user: RefreshUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<AccessTokenResponseDto> {
    const issued = await this.sessions.rotate(user, clientMeta(req));
    this.setCookies(res, issued);
    return { accessToken: issued.accessToken };
  }

  @Public()
  @Post(AUTH_ROUTES.SIGN_OUT.path)
  @HttpCode(AUTH_ROUTES.SIGN_OUT.status)
  @ResponseMessage(AUTH_ROUTES.SIGN_OUT.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.SIGN_OUT })
  async signOut(@Req() req: Request, @Res({ passthrough: true }) res: Response): Promise<void> {
    const raw = (req.cookies as Record<string, string> | undefined)?.[REFRESH_TOKEN_COOKIE];
    const payload = raw ? this.jwt.decode<RefreshTokenPayload | null>(raw) : null;
    if (payload?.sid) await this.sessions.revoke(payload.sid);
    res.clearCookie(REFRESH_TOKEN_COOKIE, { path: `/${this.prefix}/auth` });
  }

  @Public()
  @Post(AUTH_ROUTES.FORGOT_PASSWORD.path)
  @HttpCode(AUTH_ROUTES.FORGOT_PASSWORD.status)
  @ResponseMessage(AUTH_ROUTES.FORGOT_PASSWORD.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.FORGOT_PASSWORD, type: MaskedEmailResponseDto })
  forgotPassword(@Body() dto: EmailBodyDto): Promise<MaskedEmailResponseDto> {
    return this.auth.forgotPassword(dto.email);
  }

  @Public()
  @Post(AUTH_ROUTES.RESET_PASSWORD.path)
  @HttpCode(AUTH_ROUTES.RESET_PASSWORD.status)
  @ResponseMessage(AUTH_ROUTES.RESET_PASSWORD.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.RESET_PASSWORD })
  resetPassword(@Body() dto: ResetPasswordBodyDto): Promise<void> {
    return this.auth.resetPassword(dto);
  }

  @ApiBearerAuth('workspace')
  @Get(AUTH_ROUTES.ME.path)
  @HttpCode(AUTH_ROUTES.ME.status)
  @ResponseMessage(AUTH_ROUTES.ME.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.ME, type: WorkspaceSessionDto })
  me(@CurrentUser() user: AuthUser): Promise<WorkspaceSessionDto> {
    return this.sessions.session(user.membershipId);
  }

  @Public()
  @Get(AUTH_ROUTES.GET_INVITATION.path)
  @HttpCode(AUTH_ROUTES.GET_INVITATION.status)
  @ResponseMessage(AUTH_ROUTES.GET_INVITATION.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.GET_INVITATION, type: InvitationResponseDto })
  getInvitation(@Param('token') token: string): Promise<InvitationResponseDto> {
    return this.auth.getInvitation(token);
  }

  @Public()
  @Post(AUTH_ROUTES.ACCEPT_INVITATION.path)
  @HttpCode(AUTH_ROUTES.ACCEPT_INVITATION.status)
  @ResponseMessage(AUTH_ROUTES.ACCEPT_INVITATION.responseMessage)
  @SwaggerResponse({ ...AUTH_ROUTES.ACCEPT_INVITATION, type: AuthenticatedResponseDto })
  async acceptInvitation(
    @Body() dto: AcceptInvitationBodyDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authenticated(res, await this.auth.acceptInvitation(dto, clientMeta(req)));
  }

  /* ********************************* Privé ********************************** */
  private get prefix() {
    return this.config.getOrThrow<string>('app.globalPrefix');
  }

  private setCookies(res: Response, issued: IssuedSession) {
    const secure = this.config.getOrThrow<boolean>('cookie.secure');
    res.cookie(
      REFRESH_TOKEN_COOKIE,
      issued.refreshToken,
      refreshCookieOptions(secure, this.prefix),
    );
    if (issued.deviceId) res.cookie(DEVICE_COOKIE, issued.deviceId, deviceCookieOptions(secure));
  }

  private authenticated(res: Response, issued: IssuedSession): AuthenticatedResponseDto {
    this.setCookies(res, issued);
    return { status: 'AUTHENTICATED', accessToken: issued.accessToken, session: issued.session };
  }
}
