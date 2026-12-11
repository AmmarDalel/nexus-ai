/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AUTH_LINK_PATHS, TRIAL_DURATION_DAYS } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { resolveMailLocale } from 'src/modules/mail/templates';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import { SIGN_UP_REQUEST_TTL_HOURS } from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { appLink } from 'src/utils/helpers/app-link.helper';
import { isUniqueConstraintError } from 'src/utils/helpers/prisma.helper';
import { addDays, addHours, randomToken, sha256 } from 'src/utils/helpers/token.helper';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';
import type { SignUpRequest } from 'src/utils/types';
import type { SignUpRequestDto } from '../dto/requests/sign-up.dto';
import type { SignUpResponseDto } from '../dto/responses/sign-up.dto';
import { PasswordService } from './password.service';
import { type IssuedWorkspaceSignIn, WorkspaceSignInService } from './workspace-sign-in.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

interface CreatedAccount {
  userId: string;
  workspaceId: string;
}

/**
 * Sign-up in two steps. The form only creates a pending request and emails its link; the account and
 * its workspace are created when the link is used. Until then the address belongs to nobody: a
 * stranger cannot claim it in advance, nor choose the password its owner will later sign in with.
 */
@Injectable()
export class SignUpService {
  private readonly webAppUrl: string;

  constructor(
    private readonly db: DatabaseService,
    private readonly passwords: PasswordService,
    private readonly signIns: WorkspaceSignInService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
    config: ConfigService,
  ) {
    this.webAppUrl = config.getOrThrow<string>('app.webAppUrl');
  }

  /**
   * Emails the confirmation link, or warns the owner when the address already has an account.
   * Either way the answer is the same: the endpoint never reveals which addresses are registered.
   */
  async request(dto: SignUpRequestDto): Promise<SignUpResponseDto> {
    // Hashed first, whatever happens next: response times do not depend on the account existing.
    const passwordHash = await this.passwords.hash(dto.password);

    const account = await this.db.user.findUnique({
      where: { email: dto.email },
      select: { name: true, email: true, locale: true },
    });
    if (account) {
      await this.warnExistingAccount(account);
      return { email: dto.email };
    }

    const token = randomToken();
    const request = await this.db.signUpRequest.create({
      data: {
        email: dto.email,
        tokenHash: sha256(token),
        name: dto.name,
        passwordHash,
        workspaceName: dto.workspaceName,
        teamSize: dto.teamSize,
        sector: dto.sector,
        locale: dto.locale ?? 'fr',
        expiresAt: addHours(new Date(), SIGN_UP_REQUEST_TTL_HOURS),
      },
    });
    await this.sendConfirmationLink(request, token);
    return { email: dto.email };
  }

  /** The link proves the address: the account and its workspace are created and signed in at once. */
  async confirm(token: string, client: ClientMeta): Promise<IssuedWorkspaceSignIn> {
    const request = await this.db.signUpRequest.findUnique({ where: { tokenHash: sha256(token) } });
    if (!request || request.expiresAt <= new Date())
      throw new AppException(ERRORS.auth.invalidOrExpiredLink);

    let account: CreatedAccount;
    try {
      account = await this.createAccount(request);
    } catch (e) {
      // The address got an account in the meantime (another sign-up link, an invitation).
      if (isUniqueConstraintError(e)) throw new AppException(ERRORS.auth.invalidOrExpiredLink);
      throw e;
    }

    const issued = await this.signIns.open(account.userId, client);
    await this.audit.record({
      action: AUDIT_ACTIONS.SIGN_UP,
      actorType: 'USER',
      actorId: account.userId,
      workspaceId: account.workspaceId,
      client,
    });
    return issued;
  }

  /** New link for the latest pending sign-up of the address. Silent when there is none. */
  async resend(email: string): Promise<void> {
    const account = await this.db.user.findUnique({ where: { email }, select: { id: true } });
    if (account) return;
    const request = await this.findLatestPending(email);
    if (!request) return;

    const token = randomToken();
    await this.db.signUpRequest.update({
      where: { id: request.id },
      data: {
        tokenHash: sha256(token),
        expiresAt: addHours(new Date(), SIGN_UP_REQUEST_TTL_HOURS),
      },
    });
    await this.sendConfirmationLink(request, token);
  }

  /** Latest unexpired sign-up of an address that has no account yet. */
  findLatestPending(email: string): Promise<SignUpRequest | null> {
    return this.db.signUpRequest.findFirst({
      where: { email, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
  }

  /* ------------------------------- Helpers -------------------------------- */

  private createAccount(request: SignUpRequest): Promise<CreatedAccount> {
    return this.db.$transaction(async (tx) => {
      // Single use: of two concurrent clicks, only one deletes the request.
      const { count } = await tx.signUpRequest.deleteMany({ where: { id: request.id } });
      if (count === 0) throw new AppException(ERRORS.auth.invalidOrExpiredLink);

      const workspace = await tx.workspace.create({
        data: {
          name: request.workspaceName,
          teamSize: request.teamSize,
          sector: request.sector,
          trialEndsAt: addDays(new Date(), TRIAL_DURATION_DAYS),
        },
      });
      const user = await tx.user.create({
        data: {
          email: request.email,
          name: request.name,
          passwordHash: request.passwordHash,
          locale: request.locale,
          emailVerifiedAt: new Date(),
        },
      });
      await tx.workspaceMember.create({
        data: { workspaceId: workspace.id, userId: user.id, role: 'OWNER' },
      });
      // The address now has its owner: its other pending sign-ups are void.
      await tx.signUpRequest.deleteMany({ where: { email: request.email } });
      return { userId: user.id, workspaceId: workspace.id };
    });
  }

  private async sendConfirmationLink(request: SignUpRequest, token: string): Promise<void> {
    await this.mail.send(request.email, 'verifyEmail', {
      locale: resolveMailLocale(request.locale),
      name: request.name,
      workspaceName: request.workspaceName,
      url: appLink(this.webAppUrl, AUTH_LINK_PATHS.verifyEmail, { token }),
    });
  }

  private async warnExistingAccount(account: { name: string; email: string; locale: string }) {
    await this.mail.send(account.email, 'accountExists', {
      locale: resolveMailLocale(account.locale),
      name: account.name,
      signInUrl: appLink(this.webAppUrl, AUTH_LINK_PATHS.signIn),
      resetPasswordUrl: appLink(this.webAppUrl, AUTH_LINK_PATHS.forgotPassword),
    });
  }
}
