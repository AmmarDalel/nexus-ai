/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { randomUUID } from 'node:crypto';
import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import { randomToken, sha256 } from 'src/utils/helpers/token.helper';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';

/* -------------------------------------------------------------------------- */
/*                                  Contract                                  */
/* -------------------------------------------------------------------------- */

export interface SessionRecord {
  id: string;
  ownerId: string;
  familyId: string;
  expiresAt: Date;
  revokedAt: Date | null;
}

export interface NewSessionRecord {
  ownerId: string;
  familyId: string;
  tokenHash: string;
  expiresAt: Date;
  client: ClientMeta;
}

/** Storage of one realm's sessions (workspace users or platform admins). */
export interface SessionRepository {
  create(data: NewSessionRecord): Promise<void>;
  findByTokenHash(tokenHash: string): Promise<SessionRecord | null>;
  /** Atomic: false when another request already revoked it. */
  revokeIfActive(id: string): Promise<boolean>;
  revokeFamily(familyId: string): Promise<void>;
  /** Revokes the owner's sessions and returns the families that were still active. */
  revokeOwner(ownerId: string, exceptFamilyId?: string): Promise<string[]>;
  activeFamiliesOf(ownerId: string): Promise<string[]>;
  isFamilyActive(familyId: string): Promise<boolean>;
}

export interface OpenedSession {
  ownerId: string;
  familyId: string;
  refreshToken: string;
  expiresAt: Date;
}

/* -------------------------------------------------------------------------- */
/*                                  Manager                                   */
/* -------------------------------------------------------------------------- */

/**
 * Opaque refresh tokens with rotation and reuse detection:
 * - only the SHA-256 of a token is stored;
 * - each refresh revokes the presented token and issues a new one in the same family;
 * - presenting an already rotated token means it was copied: the whole family is revoked.
 * Access tokens carry the family id, so a rotation never invalidates the access token in flight.
 */
export abstract class RefreshSessionManager {
  protected abstract readonly repository: SessionRepository;

  /** Sliding lifetime, renewed on every rotation. */
  protected abstract ttlMs(): number;

  /** Hook for auditing a detected token reuse. */
  protected abstract onReuseDetected(session: SessionRecord, client: ClientMeta): Promise<void>;

  /** Removes cached access states of the given families (no-op by default). */
  protected async forgetFamilies(_familyIds: string[]): Promise<void> {}

  async open(
    ownerId: string,
    client: ClientMeta,
    familyId: string = randomUUID(),
  ): Promise<OpenedSession> {
    const refreshToken = randomToken();
    const expiresAt = new Date(Date.now() + this.ttlMs());
    await this.repository.create({
      ownerId,
      familyId,
      tokenHash: sha256(refreshToken),
      expiresAt,
      client,
    });
    return { ownerId, familyId, refreshToken, expiresAt };
  }

  async rotate(refreshToken: string | undefined, client: ClientMeta): Promise<OpenedSession> {
    if (!refreshToken) throw new AppException(ERRORS.auth.sessionExpired);
    const session = await this.repository.findByTokenHash(sha256(refreshToken));
    if (!session) throw new AppException(ERRORS.auth.sessionExpired);

    if (session.revokedAt) {
      await this.revokeFamily(session.familyId);
      await this.onReuseDetected(session, client);
      throw new AppException(ERRORS.auth.sessionExpired);
    }
    if (session.expiresAt <= new Date()) throw new AppException(ERRORS.auth.sessionExpired);
    // Two concurrent refreshes with the same token: only one wins, the other must sign in again.
    if (!(await this.repository.revokeIfActive(session.id)))
      throw new AppException(ERRORS.auth.sessionExpired);

    return this.open(session.ownerId, client, session.familyId);
  }

  /** Sign-out of the current device. Silent when the token is unknown or already revoked. */
  async revokeByToken(refreshToken: string | undefined): Promise<void> {
    if (!refreshToken) return;
    const session = await this.repository.findByTokenHash(sha256(refreshToken));
    if (session) await this.revokeFamily(session.familyId);
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.repository.revokeFamily(familyId);
    await this.forgetFamilies([familyId]);
  }

  /**
   * Signs the owner out everywhere (optionally except the current device).
   * @returns how many devices were signed out.
   */
  async revokeAllOf(ownerId: string, exceptFamilyId?: string): Promise<number> {
    const families = await this.repository.revokeOwner(ownerId, exceptFamilyId);
    await this.forgetFamilies(families);
    return families.length;
  }
}
