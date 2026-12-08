/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ROLE_LABELS } from '@nexus/shared';
import { AppException } from 'src/common/exceptions/app.exception';
import { AuditService } from 'src/modules/audit/services/audit.service';
import { DatabaseService } from 'src/modules/database/database.service';
import { MailService } from 'src/modules/mail/mail.service';
import { INVITATION_TTL_DAYS } from 'src/utils/constants/app-security.constant';
import { ERRORS } from 'src/utils/constants/errors.constants';
import { addDays, randomToken, sha256 } from 'src/utils/helpers/crypto.helper';
import type { AuthUser } from 'src/utils/interfaces/auth-user.interface';
import type { InviteMembersBodyDto, UpdateMemberBodyDto } from '../dto/requests/member.dto';
import type {
  GetMembersResponseDto,
  InviteMembersResponseDto,
  MemberItemDto,
} from '../dto/responses/member.dto';
import { mapInvitationToItemDto, mapMembershipToMemberItemDto } from '../users.mapper';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

@Injectable()
export class WorkspaceMemberService {
  constructor(
    private readonly db: DatabaseService,
    private readonly mail: MailService,
    private readonly audit: AuditService,
    private readonly config: ConfigService,
  ) {}

  async findAll(user: AuthUser): Promise<GetMembersResponseDto> {
    const [members, invitations] = await this.db.$transaction([
      this.db.membership.findMany({
        where: { tenantId: user.tenantId },
        include: { user: true },
        orderBy: { createdAt: 'asc' },
      }),
      this.db.invitation.findMany({
        where: {
          tenantId: user.tenantId,
          acceptedAt: null,
          revokedAt: null,
          expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);
    return {
      members: members.map(mapMembershipToMemberItemDto),
      invitations: invitations.map(mapInvitationToItemDto),
    };
  }

  async invite(user: AuthUser, dto: InviteMembersBodyDto): Promise<InviteMembersResponseDto> {
    const [tenant, inviter] = await Promise.all([
      this.db.tenant.findUniqueOrThrow({ where: { id: user.tenantId } }),
      this.db.user.findUniqueOrThrow({ where: { id: user.userId } }),
    ]);
    const sent: string[] = [];
    const skipped: string[] = [];
    for (const email of new Set(dto.emails.map((e) => e.toLowerCase()))) {
      const already = await this.db.membership.findFirst({
        where: { tenantId: user.tenantId, user: { email } },
        select: { id: true },
      });
      if (already) {
        skipped.push(email);
        continue;
      }
      const token = randomToken();
      await this.db.invitation.create({
        data: {
          tenantId: user.tenantId,
          email,
          role: dto.role,
          teamId: dto.teamId,
          invitedById: user.userId,
          tokenHash: sha256(token),
          expiresAt: addDays(new Date(), INVITATION_TTL_DAYS),
        },
      });
      await this.mail.send(email, 'invitation', {
        inviter: inviter.name,
        workspace: tenant.name,
        role: ROLE_LABELS[dto.role],
        url: `${this.config.getOrThrow<string>('app.webAppUrl')}/auth/invitation?token=${token}`,
      });
      sent.push(email);
    }
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'members.invited',
      metadata: { sent, role: dto.role },
    });
    return { sent, skipped };
  }

  async revokeInvitation(user: AuthUser, id: string): Promise<void> {
    const { count } = await this.db.invitation.updateMany({
      where: { id, tenantId: user.tenantId, acceptedAt: null },
      data: { revokedAt: new Date() },
    });
    if (count === 0) throw new AppException(ERRORS.member.invitationNotFound);
  }

  async update(
    user: AuthUser,
    membershipId: string,
    dto: UpdateMemberBodyDto,
  ): Promise<MemberItemDto> {
    const m = await this.guardTarget(user, membershipId);
    const updated = await this.db.membership.update({
      where: { id: m.id },
      data: { ...dto },
      include: { user: true },
    });
    if (dto.status === 'SUSPENDED') {
      await this.db.refreshToken.updateMany({
        where: { userId: m.userId, tenantId: user.tenantId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'members.updated',
      target: m.userId,
      metadata: { ...dto },
    });
    return mapMembershipToMemberItemDto(updated);
  }

  async remove(user: AuthUser, membershipId: string): Promise<void> {
    const m = await this.guardTarget(user, membershipId);
    await this.db.membership.delete({ where: { id: m.id } });
    await this.audit.log({
      tenantId: user.tenantId,
      actorType: 'USER',
      actorId: user.userId,
      action: 'members.removed',
      target: m.userId,
    });
  }

  /** L'Owner est intouchable (seul le transfert de propriété change son rôle) ; personne ne se modifie soi-même. */
  private async guardTarget(user: AuthUser, membershipId: string) {
    const m = await this.db.membership.findFirst({
      where: { id: membershipId, tenantId: user.tenantId },
    });
    if (!m) throw new AppException(ERRORS.member.memberNotFound);
    if (m.role === 'OWNER') throw new AppException(ERRORS.member.cannotEditOwner);
    if (m.id === user.membershipId) throw new AppException(ERRORS.member.cannotEditSelf);
    return m;
  }
}
