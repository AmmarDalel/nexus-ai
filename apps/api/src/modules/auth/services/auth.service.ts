/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AUTH_LINK_PATHS } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { resolveMailLocale } from 'src/modules/mail/templates';
import { ObjectStorageService } from 'src/modules/storage/object-storage.service';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { appLink } from 'src/utils/helpers/app-link.helper';
import { maskEmail } from 'src/utils/helpers/privacy.helper';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import { MEMBER_SESSION_SELECT, mapMemberToSessionResponseDto } from '../auth.mapper';
import type { ChangePasswordRequestDto } from '../dto/requests/change-password.dto';
import type { ResetPasswordRequestDto } from '../dto/requests/reset-password.dto';
import type { SignInRequestDto } from '../dto/requests/sign-in.dto';
import type { PasswordResetResponseDto } from '../dto/responses/password-reset.dto';
import type { WorkspaceSessionResponseDto } from '../dto/responses/workspace-session.dto';
import { OneTimeTokenService } from './one-time-token.service';
import { PasswordService } from './password.service';
import { SignInLimiterService } from './sign-in-limiter.service';
import { SignUpService } from './sign-up.service';
import { type IssuedWorkspaceSignIn, WorkspaceSignInService } from './workspace-sign-in.service';
import { WorkspaceSessionService } from './workspace-session.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

interface Recipient {
  name: string;
  email: string;
  locale: string;
}

/** Authentication of workspace members: sign-in, sign-out everywhere, passwords. */
@Injectable()
export class AuthService {
  private readonly webAppUrl: string;

  constructor(
    private readonly db: DatabaseService,
    private readonly passwords: PasswordService,
    private readonly tokens: OneTimeTokenService,
    private readonly limiter: SignInLimiterService,
    private readonly signIns: WorkspaceSignInService,
    private readonly signUps: SignUpService,
    private readonly sessions: WorkspaceSessionService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
    private readonly storage: ObjectStorageService,
    config: ConfigService,
  ) {
    this.webAppUrl = config.getOrThrow<string>('app.webAppUrl');
  }

  /* ------------------------------- Sign-in -------------------------------- */

  async signIn(dto: SignInRequestDto, client: ClientMeta): Promise<IssuedWorkspaceSignIn> {
    await this.limiter.assertAllowed('workspace', dto.email);
    const user = await this.db.user.findUnique({
      where: { email: dto.email },
      select: { id: true, passwordHash: true, deletedAt: true },
    });
    const account = user && !user.deletedAt ? user : null;
    // No account yet: the pending sign-up tells a forgotten confirmation from a wrong password.
    const pending = account ? null : await this.signUps.findLatestPending(dto.email);
    const passwordHash = account?.passwordHash ?? pending?.passwordHash;

    if (!(await this.passwords.verify(passwordHash, dto.password))) {
      if (await this.limiter.recordFailure('workspace', dto.email)) {
        await this.audit.record({
          action: AUDIT_ACTIONS.SIGN_IN_LOCKED,
          actorType: 'USER',
          actorId: account?.id,
          client,
        });
      }
      throw new AppException(ERRORS.auth.invalidCredentials);
    }
    await this.limiter.reset('workspace', dto.email);
    // Only revealed to someone who knows the password chosen at sign-up.
    if (!account) throw new AppException(ERRORS.auth.emailNotVerified);

    const issued = await this.signIns.open(account.id, client);
    await this.audit.record({
      action: AUDIT_ACTIONS.SIGN_IN,
      actorType: 'USER',
      actorId: account.id,
      workspaceId: issued.body.session.workspace.id,
      client,
    });
    return issued;
  }

  async me(auth: WorkspaceAuth): Promise<WorkspaceSessionResponseDto> {
    const member = await this.db.workspaceMember.findUniqueOrThrow({
      where: { id: auth.memberId },
      select: MEMBER_SESSION_SELECT,
    });
    return mapMemberToSessionResponseDto(member, (key) => this.storage.publicUrl(key));
  }

  async signOutEverywhere(auth: WorkspaceAuth, client: ClientMeta): Promise<void> {
    await this.sessions.revokeAllOf(auth.userId);
    await this.audit.record({
      action: AUDIT_ACTIONS.SIGN_OUT_ALL,
      actorType: 'USER',
      actorId: auth.userId,
      workspaceId: auth.workspaceId,
      client,
    });
  }

  /* ------------------------------- Passwords ------------------------------ */

  /** Silent for unknown addresses. */
  async forgotPassword(email: string): Promise<void> {
    const user = await this.db.user.findUnique({
      where: { email },
      select: { id: true, name: true, email: true, locale: true, deletedAt: true },
    });
    if (!user || user.deletedAt) return;
    const token = await this.tokens.issueLink('PASSWORD_RESET', { userId: user.id });
    await this.mail.send(user.email, 'resetPassword', {
      locale: resolveMailLocale(user.locale),
      name: user.name,
      url: appLink(this.webAppUrl, AUTH_LINK_PATHS.resetPassword, { token }),
    });
  }

  /** Signs out every device: whoever had the old password loses access. */
  async resetPassword(
    dto: ResetPasswordRequestDto,
    client: ClientMeta,
  ): Promise<PasswordResetResponseDto> {
    const { userId } = await this.tokens.consumeLink('PASSWORD_RESET', dto.token);
    if (!userId) throw new AppException(ERRORS.auth.invalidOrExpiredLink);
    const user = await this.db.user.findUniqueOrThrow({ where: { id: userId } });

    await this.db.user.update({
      where: { id: userId },
      data: {
        passwordHash: await this.passwords.hash(dto.password),
        passwordChangedAt: new Date(),
      },
    });
    const signedOut = await this.sessions.revokeAllOf(userId);
    await this.limiter.reset('workspace', user.email);
    await this.notifyPasswordChanged(user, client, signedOut);
    await this.audit.record({
      action: AUDIT_ACTIONS.PASSWORD_RESET,
      actorType: 'USER',
      actorId: userId,
      client,
    });
    return { emailHint: maskEmail(user.email) };
  }

  /** Keeps the current device signed in, signs out all the others. */
  async changePassword(
    auth: WorkspaceAuth,
    dto: ChangePasswordRequestDto,
    client: ClientMeta,
  ): Promise<void> {
    const user = await this.db.user.findUniqueOrThrow({ where: { id: auth.userId } });
    await this.limiter.assertAllowed('workspace', user.email);
    if (!(await this.passwords.verify(user.passwordHash, dto.currentPassword))) {
      await this.limiter.recordFailure('workspace', user.email);
      throw new AppException(ERRORS.auth.wrongCurrentPassword);
    }
    if (await this.passwords.verify(user.passwordHash, dto.newPassword))
      throw new AppException(ERRORS.auth.samePassword);

    await this.db.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await this.passwords.hash(dto.newPassword),
        passwordChangedAt: new Date(),
      },
    });
    const signedOut = await this.sessions.revokeAllOf(user.id, auth.sessionFamilyId);
    await this.notifyPasswordChanged(user, client, signedOut);
    await this.audit.record({
      action: AUDIT_ACTIONS.PASSWORD_CHANGED,
      actorType: 'USER',
      actorId: user.id,
      workspaceId: auth.workspaceId,
      client,
    });
  }

  /* -------------------------------- Emails -------------------------------- */

  /** Tells the owner when and from where: the only way to spot a change made by someone else. */
  private async notifyPasswordChanged(
    user: Recipient,
    client: ClientMeta,
    signedOutSessions: number,
  ): Promise<void> {
    await this.mail.send(user.email, 'passwordChanged', {
      locale: resolveMailLocale(user.locale),
      name: user.name,
      at: new Date().toISOString(),
      ip: client.ip,
      userAgent: client.userAgent,
      signedOutSessions,
      resetPasswordUrl: appLink(this.webAppUrl, AUTH_LINK_PATHS.forgotPassword),
    });
  }
}
