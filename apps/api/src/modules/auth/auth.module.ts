/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthController } from './controllers/auth.controller';
import { PlatformAuthController } from './controllers/platform-auth.controller';
import { AuthService } from './services/auth.service';
import { OneTimeTokenService } from './services/one-time-token.service';
import { PlatformAuthService } from './services/platform-auth.service';
import { SessionService } from './services/session.service';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { PlatformJwtStrategy } from './strategies/platform-jwt.strategy';
import { RefreshTokenStrategy } from './strategies/refresh-token.strategy';
import { AuthTokensCleanupTask } from './tasks/auth-tokens-cleanup.task';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

@Module({
  imports: [PassportModule, JwtModule.register({ global: true })],
  controllers: [AuthController, PlatformAuthController],
  providers: [
    AuthService,
    SessionService,
    OneTimeTokenService,
    PlatformAuthService,
    LocalStrategy,
    JwtStrategy,
    RefreshTokenStrategy,
    PlatformJwtStrategy,
    AuthTokensCleanupTask,
  ],
  exports: [SessionService],
})
export class AuthModule {}
