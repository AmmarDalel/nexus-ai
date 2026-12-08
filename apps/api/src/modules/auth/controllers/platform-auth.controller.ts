/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { CurrentPlatformAdmin } from 'src/common/decorators/current-user.decorator';
import { PlatformRoute } from 'src/common/decorators/platform-route.decorator';
import { Public } from 'src/common/decorators/public.decorator';
import { ResponseMessage } from 'src/common/decorators/response-message.decorator';
import { SwaggerResponse } from 'src/common/decorators/swagger-response.decorator';
import { PLATFORM_AUTH_ROUTES } from 'src/utils/constants/routes/auth.constant';
import type { PlatformAdminUser } from 'src/utils/interfaces/auth-user.interface';
import { PlatformVerifyCodeBodyDto } from '../dto/requests/platform-verify-code.dto';
import { SignInBodyDto } from '../dto/requests/sign-in.dto';
import {
  MaskedEmailResponseDto,
  PlatformAuthenticatedResponseDto,
  PlatformSessionDto,
} from '../dto/responses/session.dto';
import { PlatformAuthService } from '../services/platform-auth.service';

/* -------------------------------------------------------------------------- */
/*                                 Controller                                 */
/* -------------------------------------------------------------------------- */

@ApiTags('Platform · Auth')
@Controller(PLATFORM_AUTH_ROUTES.BASE)
@Throttle({ default: { ttl: 60_000, limit: 5 } })
export class PlatformAuthController {
  constructor(private readonly platformAuth: PlatformAuthService) {}

  @Public()
  @Post(PLATFORM_AUTH_ROUTES.SIGN_IN.path)
  @HttpCode(PLATFORM_AUTH_ROUTES.SIGN_IN.status)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.SIGN_IN.responseMessage)
  @SwaggerResponse({ ...PLATFORM_AUTH_ROUTES.SIGN_IN, type: MaskedEmailResponseDto })
  signIn(@Body() dto: SignInBodyDto) {
    return this.platformAuth.signIn(dto.email, dto.password);
  }

  @Public()
  @Post(PLATFORM_AUTH_ROUTES.VERIFY_CODE.path)
  @HttpCode(PLATFORM_AUTH_ROUTES.VERIFY_CODE.status)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.VERIFY_CODE.responseMessage)
  @SwaggerResponse({ ...PLATFORM_AUTH_ROUTES.VERIFY_CODE, type: PlatformAuthenticatedResponseDto })
  verifyCode(
    @Body() dto: PlatformVerifyCodeBodyDto,
    @Req() req: Request,
  ): Promise<PlatformAuthenticatedResponseDto> {
    return this.platformAuth.verifyCode(dto.email, dto.code, req.ip);
  }

  @PlatformRoute()
  @Get(PLATFORM_AUTH_ROUTES.ME.path)
  @HttpCode(PLATFORM_AUTH_ROUTES.ME.status)
  @ResponseMessage(PLATFORM_AUTH_ROUTES.ME.responseMessage)
  @SwaggerResponse({ ...PLATFORM_AUTH_ROUTES.ME, type: PlatformSessionDto })
  me(@CurrentPlatformAdmin() admin: PlatformAdminUser): Promise<PlatformSessionDto> {
    return this.platformAuth.me(admin.adminId);
  }
}
