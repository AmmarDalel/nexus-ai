/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import { ObjectStorageService } from 'src/modules/storage/object-storage.service';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';
import {
  MEMBER_SESSION_SELECT,
  mapMemberToSessionResponseDto,
  type MemberWithSession,
} from '../auth.mapper';
import { assertWorkspaceAccess } from '../auth.policy';
import type { SignedInWorkspaceResponseDto } from '../dto/responses/signed-in-workspace.dto';
import { AccessTokenService } from './access-token.service';
import type { OpenedSession } from './refresh-session.manager';
import { WorkspaceSessionService } from './workspace-session.service';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

/** What the controller returns (body) and writes in the refresh cookie (refresh). */
export interface IssuedWorkspaceSignIn {
  body: SignedInWorkspaceResponseDto;
  refresh: OpenedSession;
}

/** Opens and renews workspace sessions: the single place where tokens are issued. */
@Injectable()
export class WorkspaceSignInService {
  constructor(
    private readonly db: DatabaseService,
    private readonly tokens: AccessTokenService,
    private readonly sessions: WorkspaceSessionService,
    private readonly storage: ObjectStorageService,
  ) {}

  async open(userId: string, client: ClientMeta): Promise<IssuedWorkspaceSignIn> {
    const member = await this.loadMember(userId);
    const refresh = await this.sessions.open(userId, client);
    await this.db.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
    return { body: await this.signedIn(member, refresh.familyId), refresh };
  }

  async refresh(
    refreshToken: string | undefined,
    client: ClientMeta,
  ): Promise<IssuedWorkspaceSignIn> {
    const refresh = await this.sessions.rotate(refreshToken, client);
    try {
      const member = await this.loadMember(refresh.ownerId);
      return { body: await this.signedIn(member, refresh.familyId), refresh };
    } catch (e) {
      // Access lost since the last refresh (suspension…): the renewed session must not survive.
      await this.sessions.revokeFamily(refresh.familyId);
      throw e;
    }
  }

  private async loadMember(userId: string): Promise<MemberWithSession> {
    const member = await this.db.workspaceMember.findUnique({
      where: { userId },
      select: MEMBER_SESSION_SELECT,
    });
    if (!member || member.user.deletedAt) throw new AppException(ERRORS.auth.sessionExpired);
    assertWorkspaceAccess(member);
    return member;
  }

  private async signedIn(
    member: MemberWithSession,
    familyId: string,
  ): Promise<SignedInWorkspaceResponseDto> {
    const accessToken = await this.tokens.signWorkspace({
      sub: member.user.id,
      wid: member.workspace.id,
      mid: member.id,
      sid: familyId,
    });
    return {
      accessToken,
      session: mapMemberToSessionResponseDto(member, (key) => this.storage.publicUrl(key)),
    };
  }
}
