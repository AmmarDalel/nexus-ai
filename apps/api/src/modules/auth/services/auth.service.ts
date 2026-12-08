/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ROLE_LABELS } from '@nexus/shared';
import { compare, hash } from 'bcryptjs';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { ONE_TIME_TOKEN_TTL_MINUTES, TRIAL_DAYS } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { describeDevice, getDummyHash } from 'src/utils/helpers/auth.helper';
import { addDays, maskEmail, randomToken, sha256, slugify } from 'src/utils/helpers/crypto.helper';
import type { ClientMeta } from 'src/utils/interfaces/auth-user.interface';
import type { User } from 'src/utils/types';
import type { AcceptInvitationBodyDto } from '../dto/requests/accept-invitation.dto';
import type { ResetPasswordBodyDto } from '../dto/requests/reset-password.dto';
import type { SignUpBodyDto } from '../dto/requests/sign-up.dto';
import type { VerifyEmailBodyDto } from '../dto/requests/verify-email.dto';
import type { InvitationResponseDto, MaskedEmailResponseDto } from '../dto/responses/session.dto';
import { OneTimeTokenService } from './one-time-token.service';
import { type IssuedSession, SessionService } from './session.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

export type SignInOutcome = IssuedSession | { linkSent: true; maskedEmail: string };

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly tokens: OneTimeTokenService,
    private readonly sessions: SessionService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  private get webUrl() {
    return this.config.getOrThrow<string>('app.webAppUrl');
  }

  private get rounds() {
    return this.config.getOrThrow<number>('auth.bcryptRounds');
  }

  /* ******************************* Inscription ****************************** */
  async signUp(dto: SignUpBodyDto): Promise<MaskedEmailResponseDto> {
    const email = dto.email.toLowerCase();
    if (await this.db.user.findUnique({ where: { email }, select: { id: true } })) {
      throw new AppException(ERRORS.auth.emailIsAlreadyUsed);
    }
    const passwordHash = await hash(dto.password, this.rounds);
    const slug = await this.uniqueSlug(dto.workspaceName);
    const user = await this.db.$transaction(async (tx) => {
      const user = await tx.user.create({ data: { email, name: dto.name, passwordHash } });
      await tx.tenant.create({
        data: {
          name: dto.workspaceName,
          slug,
          trialEndsAt: addDays(new Date(), TRIAL_DAYS),
          agentConfig: { create: {} },
          memberships: { create: { userId: user.id, role: 'OWNER' } },
        },
      });
      return user;
    });
    await this.sendVerificationCode(user);
    return { maskedEmail: maskEmail(email) };
  }

  async verifyEmail(dto: VerifyEmailBodyDto, meta: ClientMeta): Promise<IssuedSession> {
    const user = await this.db.user.findUnique({ where: { email: dto.email.toLowerCase() } });
    if (!user) throw new AppException(ERRORS.auth.invalidCode);
    await this.tokens.consumeCode('EMAIL_VERIFICATION', user.id, dto.code);
    await this.db.user.update({ where: { id: user.id }, data: { emailVerifiedAt: new Date() } });
    const issued = await this.sessions.issue(user.id, {
      ...meta,
      deviceId: await this.trustDevice(user.id, meta),
    });
    await this.mail.send(user.email, 'welcome', {
      name: user.name,
      workspace: issued.session.tenant.name,
      url: this.webUrl,
    });
    return issued;
  }

  async resendVerification(email: string): Promise<MaskedEmailResponseDto> {
    const user = await this.db.user.findUnique({ where: { email: email.toLowerCase() } });
    if (user && !user.emailVerifiedAt) await this.sendVerificationCode(user);
    return { maskedEmail: maskEmail(email) };
  }

  /* *************************** Connexion (LocalStrategy) ******************** */
  /** Temps constant même si le compte n'existe pas (DUMMY_HASH) : pas d'énumération des emails. */
  async validateCredentials(email: string, password: string): Promise<User> {
    const user = await this.db.user.findUnique({ where: { email: email.toLowerCase() } });
    const ok = await compare(password, user?.passwordHash ?? getDummyHash(this.rounds));
    if (!user || !user.passwordHash || !ok) throw new AppException(ERRORS.auth.wrongCredentials);
    if (!user.emailVerifiedAt) {
      await this.sendVerificationCode(user);
      throw new AppException(ERRORS.auth.emailIsNotVerified);
    }
    return user;
  }

  /** Appareil de confiance : session directe. Nouvel appareil : lien de confirmation par email (double authentification). */
  async signIn(user: User, meta: ClientMeta): Promise<SignInOutcome> {
    if (meta.deviceId) {
      const known = await this.db.trustedDevice.findFirst({
        where: { id: meta.deviceId, userId: user.id },
      });
      if (known) {
        await this.db.trustedDevice.update({
          where: { id: known.id },
          data: { lastSeenAt: new Date() },
        });
        return this.sessions.issue(user.id, meta);
      }
    }
    const token = await this.tokens.issueLink('LOGIN_LINK', user.id, {
      ip: meta.ip ?? null,
      userAgent: meta.userAgent ?? null,
    });
    await this.mail.send(user.email, 'login-link', {
      name: user.name,
      url: `${this.webUrl}/auth/confirm?token=${token}`,
      device: describeDevice(meta.userAgent),
      ip: meta.ip ?? 'inconnue',
    });
    return { linkSent: true, maskedEmail: maskEmail(user.email) };
  }

  async confirmSignIn(token: string, meta: ClientMeta): Promise<IssuedSession> {
    const t = await this.tokens.consumeLink('LOGIN_LINK', token);
    if (!t.userId) throw new AppException(ERRORS.auth.invalidOrExpiredLink);
    return this.sessions.issue(t.userId, {
      ...meta,
      deviceId: await this.trustDevice(t.userId, meta),
    });
  }

  /* ****************************** Mot de passe ****************************** */
  async forgotPassword(email: string): Promise<MaskedEmailResponseDto> {
    const user = await this.db.user.findUnique({ where: { email: email.toLowerCase() } });
    // Même réponse que le compte existe ou non.
    if (user) {
      const token = await this.tokens.issueLink('PASSWORD_RESET', user.id);
      await this.mail.send(user.email, 'reset-password', {
        name: user.name,
        url: `${this.webUrl}/auth/reset-password?token=${token}`,
      });
    }
    return { maskedEmail: maskEmail(email) };
  }

  async resetPassword(dto: ResetPasswordBodyDto): Promise<void> {
    const t = await this.tokens.consumeLink('PASSWORD_RESET', dto.token);
    const user = await this.db.user.findUnique({ where: { id: t.userId ?? '' } });
    if (!user) throw new AppException(ERRORS.auth.invalidOrExpiredLink);
    if (user.passwordHash && (await compare(dto.password, user.passwordHash)))
      throw new AppException(ERRORS.auth.samePassword);

    await this.db.user.update({
      where: { id: user.id },
      data: {
        passwordHash: await hash(dto.password, this.rounds),
        passwordChangedAt: new Date(),
        emailVerifiedAt: user.emailVerifiedAt ?? new Date(),
      },
    });
    // Les access tokens antérieurs sont refusés par JwtStrategy (passwordChangedAt) ; on ferme aussi les refresh.
    await this.sessions.revokeAll(user.id);
    if (dto.signOutOtherDevices !== false)
      await this.db.trustedDevice.deleteMany({ where: { userId: user.id } });
    await this.mail.send(user.email, 'password-changed', { name: user.name });
  }

  /* ******************************* Invitations ****************************** */
  async getInvitation(token: string): Promise<InvitationResponseDto> {
    const inv = await this.findValidInvitation(token);
    const existing = await this.db.user.findUnique({
      where: { email: inv.email },
      select: { id: true },
    });
    return {
      email: inv.email,
      workspace: inv.tenant.name,
      role: inv.role,
      roleLabel: ROLE_LABELS[inv.role],
      hasAccount: !!existing,
    };
  }

  async acceptInvitation(dto: AcceptInvitationBodyDto, meta: ClientMeta): Promise<IssuedSession> {
    const inv = await this.findValidInvitation(dto.token);
    const passwordHash = await hash(dto.password, this.rounds);
    const user = await this.db.$transaction(async (tx) => {
      const user = await tx.user.upsert({
        where: { email: inv.email },
        update: {},
        create: { email: inv.email, name: dto.name, passwordHash, emailVerifiedAt: new Date() },
      });
      await tx.membership.upsert({
        where: { tenantId_userId: { tenantId: inv.tenantId, userId: user.id } },
        update: { status: 'ACTIVE', role: inv.role, teamId: inv.teamId },
        create: { tenantId: inv.tenantId, userId: user.id, role: inv.role, teamId: inv.teamId },
      });
      await tx.invitation.update({ where: { id: inv.id }, data: { acceptedAt: new Date() } });
      return user;
    });
    // Le lien reçu par email prouve la possession de l'adresse : l'appareil est confirmé.
    return this.sessions.issue(
      user.id,
      { ...meta, deviceId: await this.trustDevice(user.id, meta) },
      inv.tenantId,
    );
  }

  /* ********************************* Privé ********************************** */
  private async findValidInvitation(token: string) {
    const inv = await this.db.invitation.findUnique({
      where: { tokenHash: sha256(token) },
      include: { tenant: true },
    });
    if (!inv || inv.acceptedAt || inv.revokedAt || inv.expiresAt < new Date())
      throw new AppException(ERRORS.auth.invitationInvalid);
    return inv;
  }

  private async sendVerificationCode(user: User) {
    const code = await this.tokens.issueCode('EMAIL_VERIFICATION', user.id);
    await this.mail.send(user.email, 'verify-email', { name: user.name, code });
  }

  private async trustDevice(userId: string, meta: ClientMeta): Promise<string> {
    const d = await this.db.trustedDevice.create({
      data: { userId, label: describeDevice(meta.userAgent) },
    });
    return d.id;
  }

  private async uniqueSlug(name: string): Promise<string> {
    const base = slugify(name) || 'workspace';
    for (let i = 0; i < 5; i++) {
      const slug =
        i === 0
          ? base
          : `${base}-${randomToken(3)
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '')}`;
      if (!(await this.db.tenant.findUnique({ where: { slug }, select: { id: true } })))
        return slug;
    }
    return `${base}-${Date.now().toString(36)}`;
  }

  static readonly LINK_TTL_SECONDS = ONE_TIME_TOKEN_TTL_MINUTES.LOGIN_LINK * 60;
}
