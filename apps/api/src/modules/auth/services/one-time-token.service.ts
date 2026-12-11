/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AppException } from 'src/common/exceptions/app.exception';
import { DatabaseService } from 'src/modules/database/database.service';
import {
  ONE_TIME_TOKEN_TTL_MINUTES,
  PLATFORM_CODE_MAX_ATTEMPTS,
} from 'src/utils/constants/auth.constant';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { TokenPurpose } from 'src/utils/enums';
import {
  addMinutes,
  randomNumericCode,
  randomToken,
  safeEqualHex,
  sha256,
} from 'src/utils/helpers/token.helper';
import type { OneTimeToken } from 'src/utils/types';

/* -------------------------------------------------------------------------- */
/*                                  Service                                   */
/* -------------------------------------------------------------------------- */

type TokenOwner = { userId: string } | { platformAdminId: string };

/**
 * Single-use secrets sent by email: links (email verification, password reset) and codes
 * (platform sign-in). Only hashes are stored; issuing a new one voids the previous ones.
 */
@Injectable()
export class OneTimeTokenService {
  constructor(private readonly db: DatabaseService) {}

  /** Returns the raw token to put in the emailed link. */
  async issueLink(purpose: TokenPurpose, owner: TokenOwner): Promise<string> {
    const token = randomToken();
    await this.replace(purpose, owner, { tokenHash: sha256(token) });
    return token;
  }

  async consumeLink(purpose: TokenPurpose, token: string): Promise<OneTimeToken> {
    const row = await this.db.oneTimeToken.findUnique({ where: { tokenHash: sha256(token) } });
    if (!row || row.purpose !== purpose || !this.isUsable(row))
      throw new AppException(ERRORS.auth.invalidOrExpiredLink);
    await this.markUsed(row.id, ERRORS.auth.invalidOrExpiredLink);
    return row;
  }

  /** Returns the challenge id (sent back by the client) and the code (sent by email). */
  async issueCode(
    purpose: TokenPurpose,
    owner: TokenOwner,
  ): Promise<{ challengeId: string; code: string }> {
    const challengeId = randomUUID();
    const code = randomNumericCode();
    await this.replace(purpose, owner, {
      id: challengeId,
      tokenHash: this.codeHash(challengeId, code),
    });
    return { challengeId, code };
  }

  /** A wrong code counts as an attempt; past the limit the code is burnt. */
  async consumeCode(
    purpose: TokenPurpose,
    challengeId: string,
    code: string,
  ): Promise<OneTimeToken> {
    const error = ERRORS.auth.invalidOrExpiredCode;
    const row = await this.db.oneTimeToken.findUnique({ where: { id: challengeId } });
    if (!row || row.purpose !== purpose || !this.isUsable(row)) throw new AppException(error);

    if (!safeEqualHex(this.codeHash(challengeId, code), row.tokenHash)) {
      const attempts = row.attempts + 1;
      await this.db.oneTimeToken.update({
        where: { id: row.id },
        data: {
          attempts,
          ...(attempts >= PLATFORM_CODE_MAX_ATTEMPTS ? { usedAt: new Date() } : {}),
        },
      });
      throw new AppException(error);
    }
    await this.markUsed(row.id, error);
    return row;
  }

  private async replace(
    purpose: TokenPurpose,
    owner: TokenOwner,
    secret: { id?: string; tokenHash: string },
  ): Promise<void> {
    await this.db.$transaction([
      this.db.oneTimeToken.updateMany({
        where: { purpose, ...owner, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.db.oneTimeToken.create({
        data: {
          ...secret,
          ...owner,
          purpose,
          expiresAt: addMinutes(new Date(), ONE_TIME_TOKEN_TTL_MINUTES[purpose]),
        },
      }),
    ]);
  }

  private isUsable(row: OneTimeToken): boolean {
    return !row.usedAt && row.expiresAt > new Date();
  }

  /** Conditional update: two concurrent requests can never consume the same token twice. */
  private async markUsed(id: string, error: (typeof ERRORS.auth)[keyof typeof ERRORS.auth]) {
    const { count } = await this.db.oneTimeToken.updateMany({
      where: { id, usedAt: null },
      data: { usedAt: new Date() },
    });
    if (count === 0) throw new AppException(error);
  }

  /** Bound to the challenge: a code is useless without the matching challenge id. */
  private codeHash(challengeId: string, code: string): string {
    return sha256(`${challengeId}:${code}`);
  }
}
