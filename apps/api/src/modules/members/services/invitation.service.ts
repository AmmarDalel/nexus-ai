/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AUTH_LINK_PATHS, canManageRole, INVITATION_TTL_DAYS } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/audit.service';
import { PasswordService } from 'src/modules/auth/services/password.service';
import {
  type IssuedWorkspaceSignIn,
  WorkspaceSignInService,
} from 'src/modules/auth/services/workspace-sign-in.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { resolveMailLocale } from 'src/modules/mail/templates';
import { AUDIT_ACTIONS } from 'src/utils/constants/audit.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { INVITATION_DAILY_LIMIT } from 'src/utils/constants/members.constant';
import { appLink } from 'src/utils/helpers/app-link.helper';
import { isUniqueConstraintError } from 'src/utils/helpers/prisma.helper';
import { addDays, addHours, randomToken, sha256 } from 'src/utils/helpers/token.helper';
import type { ClientMeta, WorkspaceAuth } from 'src/utils/interfaces/auth.interface';
import type { Invitation } from 'src/utils/types';
import type { AcceptInvitationRequestDto } from '../dto/requests/accept-invitation.dto';
import type { InviteMemberRequestDto } from '../dto/requests/invite-member.dto';
import type { InvitationPreviewResponseDto } from '../dto/responses/invitation-preview.dto';
import type { PendingInvitationResponseDto } from '../dto/responses/pending-invitation.dto';
import {
  INVITATION_ITEM_SELECT,
  PENDING_INVITATION as PENDING,
  mapInvitationToResponseDto,
} from '../members.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** Invitations: sent by an Owner or an Admin, accepted through a single-use emailed link. */
@Injectable()
export class InvitationService {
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

  /* -------------------------- Workspace side ----------------------------- */

  async listPending(auth: WorkspaceAuth): Promise<PendingInvitationResponseDto[]> {
    const invitations = await this.db.invitation.findMany({
      where: { workspaceId: auth.workspaceId, ...PENDING },
      select: INVITATION_ITEM_SELECT,
      orderBy: { createdAt: 'desc' },
    });
    return invitations.map((i) => mapInvitationToResponseDto(i));
  }

  /** Inviting an address again replaces its pending invitation. */
  async invite(
    auth: WorkspaceAuth,
    dto: InviteMemberRequestDto,
    client: ClientMeta,
  ): Promise<PendingInvitationResponseDto> {
    if (!canManageRole(auth.role, dto.role))
      throw new AppException(ERRORS.member.roleNotManageable);
    // Only this workspace's members are reported: whether the address has an account elsewhere
    // stays private (the invitee learns it from the link).
    const member = await this.db.workspaceMember.findFirst({
      where: { workspaceId: auth.workspaceId, user: { email: dto.email } },
      select: { id: true },
    });
    if (member) throw new AppException(ERRORS.member.emailAlreadyMember);
    await this.assertDailyLimit(auth.workspaceId);

    const token = randomToken();
    const invitation = await this.db.$transaction(async (tx) => {
      await tx.invitation.updateMany({
        where: { workspaceId: auth.workspaceId, email: dto.email, ...PENDING },
        data: { revokedAt: new Date() },
      });
      return tx.invitation.create({
        data: {
          workspaceId: auth.workspaceId,
          email: dto.email,
          role: dto.role,
          invitedById: auth.userId,
          tokenHash: sha256(token),
          expiresAt: addDays(new Date(), INVITATION_TTL_DAYS),
        },
        select: INVITATION_ITEM_SELECT,
      });
    });

    await this.sendInvitation(auth, invitation, token);
    await this.audit.record({
      action: AUDIT_ACTIONS.MEMBER_INVITED,
      actorType: 'USER',
      actorId: auth.userId,
      workspaceId: auth.workspaceId,
      targetType: 'invitation',
      targetId: invitation.id,
      metadata: { email: dto.email, role: dto.role },
      client,
    });
    return mapInvitationToResponseDto(invitation);
  }

  /** New link and new expiry; the previous link stops working. */
  async resend(auth: WorkspaceAuth, invitationId: string): Promise<PendingInvitationResponseDto> {
    await this.findManageable(auth, invitationId);
    const token = randomToken();
    const invitation = await this.db.invitation.update({
      where: { id: invitationId },
      data: { tokenHash: sha256(token), expiresAt: addDays(new Date(), INVITATION_TTL_DAYS) },
      select: INVITATION_ITEM_SELECT,
    });
    await this.sendInvitation(auth, invitation, token);
    return mapInvitationToResponseDto(invitation);
  }

  async revoke(auth: WorkspaceAuth, invitationId: string, client: ClientMeta): Promise<void> {
    await this.findManageable(auth, invitationId);
    await this.db.invitation.update({
      where: { id: invitationId },
      data: { revokedAt: new Date() },
    });
    await this.audit.record({
      action: AUDIT_ACTIONS.INVITATION_REVOKED,
      actorType: 'USER',
      actorId: auth.userId,
      workspaceId: auth.workspaceId,
      targetType: 'invitation',
      targetId: invitationId,
      client,
    });
  }

  /* ---------------------------- Invitee side ----------------------------- */

  async preview(token: string): Promise<InvitationPreviewResponseDto> {
    const invitation = await this.findUsable(token);
    const details = await this.db.invitation.findUniqueOrThrow({
      where: { id: invitation.id },
      select: { workspace: { select: { name: true } }, invitedBy: { select: { name: true } } },
    });
    return {
      email: invitation.email,
      role: invitation.role,
      workspaceName: details.workspace.name,
      inviterName: details.invitedBy?.name ?? null,
    };
  }

  /** Creates the account (the link proves the address) and signs it in. */
  async accept(
    dto: AcceptInvitationRequestDto,
    client: ClientMeta,
  ): Promise<IssuedWorkspaceSignIn> {
    const invitation = await this.findUsable(dto.token);
    const passwordHash = await this.passwords.hash(dto.password);

    let userId: string;
    try {
      userId = await this.db.$transaction(async (tx) => {
        const { count } = await tx.invitation.updateMany({
          where: { id: invitation.id, ...PENDING },
          data: { acceptedAt: new Date() },
        });
        if (count === 0) throw new AppException(ERRORS.auth.invalidOrExpiredLink);
        const user = await tx.user.create({
          data: {
            email: invitation.email,
            name: dto.name,
            passwordHash,
            locale: dto.locale ?? 'fr',
            emailVerifiedAt: new Date(),
          },
        });
        await tx.workspaceMember.create({
          data: {
            workspaceId: invitation.workspaceId,
            userId: user.id,
            role: invitation.role,
            invitedById: invitation.invitedById,
          },
        });
        return user.id;
      });
    } catch (e) {
      // The address was registered in the meantime.
      if (isUniqueConstraintError(e)) throw new AppException(ERRORS.member.emailAlreadyRegistered);
      throw e;
    }

    await this.audit.record({
      action: AUDIT_ACTIONS.INVITATION_ACCEPTED,
      actorType: 'USER',
      actorId: userId,
      workspaceId: invitation.workspaceId,
      targetType: 'invitation',
      targetId: invitation.id,
      client,
    });
    return this.signIns.open(userId, client);
  }

  /* ------------------------------ Internals ------------------------------ */

  private async findManageable(auth: WorkspaceAuth, invitationId: string) {
    const invitation = await this.db.invitation.findFirst({
      where: { id: invitationId, workspaceId: auth.workspaceId, ...PENDING },
      select: { role: true },
    });
    if (!invitation) throw new AppException(ERRORS.member.invitationNotFound);
    if (!canManageRole(auth.role, invitation.role))
      throw new AppException(ERRORS.member.roleNotManageable);
  }

  /** Counted over a rolling day: revoking and inviting again does not reset the counter. */
  private async assertDailyLimit(workspaceId: string): Promise<void> {
    const [workspace, sent] = await Promise.all([
      this.db.workspace.findUniqueOrThrow({ where: { id: workspaceId }, select: { status: true } }),
      this.db.invitation.count({
        where: { workspaceId, createdAt: { gte: addHours(new Date(), -24) } },
      }),
    ]);
    const limit =
      workspace.status === 'ACTIVE' ? INVITATION_DAILY_LIMIT.ACTIVE : INVITATION_DAILY_LIMIT.TRIAL;
    if (sent >= limit) throw new AppException(ERRORS.member.invitationLimitReached);
  }

  /**
   * Pending, not expired, the workspace still open, and the address still free. Only the link holder
   * (the mailbox owner) learns that the address already has an account.
   */
  private async findUsable(token: string): Promise<Invitation> {
    const invitation = await this.db.invitation.findUnique({
      where: { tokenHash: sha256(token) },
      include: { workspace: { select: { status: true, deletedAt: true } } },
    });
    const usable =
      invitation &&
      !invitation.acceptedAt &&
      !invitation.revokedAt &&
      invitation.expiresAt > new Date() &&
      !invitation.workspace.deletedAt &&
      ['TRIAL', 'ACTIVE'].includes(invitation.workspace.status);
    if (!usable) throw new AppException(ERRORS.auth.invalidOrExpiredLink);

    const account = await this.db.user.findUnique({
      where: { email: invitation.email },
      select: { id: true },
    });
    if (account) throw new AppException(ERRORS.member.emailAlreadyRegistered);
    return invitation;
  }

  private async sendInvitation(
    auth: WorkspaceAuth,
    invitation: { email: string; role: Invitation['role']; expiresAt: Date },
    token: string,
  ): Promise<void> {
    const inviter = await this.db.workspaceMember.findUniqueOrThrow({
      where: { id: auth.memberId },
      select: {
        user: { select: { name: true, locale: true } },
        workspace: {
          select: {
            name: true,
            sector: true,
            _count: { select: { members: { where: { status: 'ACTIVE' } } } },
          },
        },
      },
    });
    await this.mail.send(invitation.email, 'invitation', {
      locale: resolveMailLocale(inviter.user.locale),
      inviterName: inviter.user.name,
      workspaceName: inviter.workspace.name,
      memberCount: inviter.workspace._count.members,
      sector: inviter.workspace.sector,
      role: invitation.role,
      inviteeEmail: invitation.email,
      expiresAt: invitation.expiresAt.toISOString(),
      url: appLink(this.webAppUrl, AUTH_LINK_PATHS.acceptInvitation, { token }),
    });
  }
}
