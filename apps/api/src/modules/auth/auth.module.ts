/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './controllers/auth.controller';
import { PlatformAuthController } from './controllers/platform-auth.controller';
import { AccessTokenService } from './services/access-token.service';
import { AuthCookieService } from './services/auth-cookie.service';
import { AuthService } from './services/auth.service';
import { OneTimeTokenService } from './services/one-time-token.service';
import { PasswordService } from './services/password.service';
import { PlatformAuthService } from './services/platform-auth.service';
import { PlatformSessionService } from './services/platform-session.service';
import { SignInLimiterService } from './services/sign-in-limiter.service';
import { SignUpService } from './services/sign-up.service';
import { WorkspaceSessionService } from './services/workspace-session.service';
import { WorkspaceSignInService } from './services/workspace-sign-in.service';
import { AuthMaintenanceTask } from './tasks/auth-maintenance.task';

/* -------------------------------------------------------------------------- */
/*                                   Module                                   */
/* -------------------------------------------------------------------------- */

/**
 * Identity of both realms (workspace members, Nexus AI team). Exports what the global AuthGuard
 * (registered in AppModule) and the other modules (members, realtime) need.
 */
@Module({
  imports: [JwtModule.register({})],
  controllers: [AuthController, PlatformAuthController],
  providers: [
    AuthService,
    PlatformAuthService,
    AccessTokenService,
    AuthCookieService,
    OneTimeTokenService,
    PasswordService,
    SignInLimiterService,
    SignUpService,
    WorkspaceSessionService,
    WorkspaceSignInService,
    PlatformSessionService,
    AuthMaintenanceTask,
  ],
  exports: [
    AccessTokenService,
    AuthCookieService,
    PasswordService,
    PlatformSessionService,
    WorkspaceSessionService,
    WorkspaceSignInService,
  ],
})
export class AuthModule {}
