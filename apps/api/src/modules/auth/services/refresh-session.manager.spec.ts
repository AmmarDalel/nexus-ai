import { AppException } from 'src/common/exceptions/app.exception';
import { ERRORS } from 'src/utils/constants/errors.constant';
import type { ClientMeta } from 'src/utils/interfaces/auth.interface';
import {
  type NewSessionRecord,
  RefreshSessionManager,
  type SessionRecord,
  type SessionRepository,
} from './refresh-session.manager';

/* ------------------------------ Test doubles ------------------------------ */

class InMemorySessions implements SessionRepository {
  readonly rows: (SessionRecord & { tokenHash: string })[] = [];

  create({ ownerId, familyId, tokenHash, expiresAt }: NewSessionRecord) {
    const id = String(this.rows.length + 1);
    this.rows.push({ id, ownerId, familyId, tokenHash, expiresAt, revokedAt: null });
    return Promise.resolve();
  }
  findByTokenHash(tokenHash: string) {
    return Promise.resolve(this.rows.find((r) => r.tokenHash === tokenHash) ?? null);
  }
  revokeIfActive(id: string) {
    const row = this.rows.find((r) => r.id === id && !r.revokedAt);
    if (row) row.revokedAt = new Date();
    return Promise.resolve(!!row);
  }
  revokeFamily(familyId: string) {
    for (const r of this.rows) if (r.familyId === familyId) r.revokedAt ??= new Date();
    return Promise.resolve();
  }
  revokeOwner(ownerId: string, exceptFamilyId?: string) {
    const families = new Set<string>();
    for (const r of this.rows)
      if (r.ownerId === ownerId && r.familyId !== exceptFamilyId && !r.revokedAt) {
        r.revokedAt = new Date();
        families.add(r.familyId);
      }
    return Promise.resolve([...families]);
  }
  activeFamiliesOf(ownerId: string) {
    const active = this.rows.filter((r) => r.ownerId === ownerId && !r.revokedAt);
    return Promise.resolve([...new Set(active.map((r) => r.familyId))]);
  }
  isFamilyActive(familyId: string) {
    const now = new Date();
    return Promise.resolve(
      this.rows.some((r) => r.familyId === familyId && !r.revokedAt && r.expiresAt > now),
    );
  }
}

class TestManager extends RefreshSessionManager {
  readonly reuses: SessionRecord[] = [];
  readonly forgotten: string[] = [];
  constructor(protected readonly repository: InMemorySessions) {
    super();
  }
  protected ttlMs() {
    return 60_000;
  }
  protected onReuseDetected(session: SessionRecord) {
    this.reuses.push(session);
    return Promise.resolve();
  }
  protected override forgetFamilies(ids: string[]) {
    this.forgotten.push(...ids);
    return Promise.resolve();
  }
}

const client: ClientMeta = { ip: '127.0.0.1', userAgent: 'jest' };

async function expectSessionExpired(promise: Promise<unknown>) {
  const error = await promise.then(
    () => null,
    (e: unknown) => e,
  );
  expect(error).toBeInstanceOf(AppException);
  expect((error as AppException).getResponse()).toMatchObject({
    code: ERRORS.auth.sessionExpired.code,
  });
}

/* --------------------------------- Tests ---------------------------------- */

describe('RefreshSessionManager', () => {
  let repo: InMemorySessions;
  let manager: TestManager;

  beforeEach(() => {
    repo = new InMemorySessions();
    manager = new TestManager(repo);
  });

  it('stores only the hash of the refresh token', async () => {
    const { refreshToken } = await manager.open('user-1', client);
    expect(repo.rows[0]!.tokenHash).not.toBe(refreshToken);
    expect(repo.rows[0]!.tokenHash).toMatch(/^[a-f0-9]{64}$/);
  });

  it('rotates the token within the same family', async () => {
    const first = await manager.open('user-1', client);
    const second = await manager.rotate(first.refreshToken, client);

    expect(second.refreshToken).not.toBe(first.refreshToken);
    expect(second.familyId).toBe(first.familyId);
    expect(second.ownerId).toBe('user-1');
    expect(repo.rows[0]!.revokedAt).not.toBeNull();
  });

  it('revokes the whole family when a rotated token is reused', async () => {
    const first = await manager.open('user-1', client);
    const second = await manager.rotate(first.refreshToken, client);

    await expectSessionExpired(manager.rotate(first.refreshToken, client));
    expect(manager.reuses).toHaveLength(1);
    // The legitimate, latest token is dead too: the thief and the victim both sign in again.
    await expectSessionExpired(manager.rotate(second.refreshToken, client));
    expect(await repo.isFamilyActive(first.familyId)).toBe(false);
  });

  it('rejects missing, unknown and expired tokens', async () => {
    await expectSessionExpired(manager.rotate(undefined, client));
    await expectSessionExpired(manager.rotate('unknown', client));

    const opened = await manager.open('user-1', client);
    repo.rows[0]!.expiresAt = new Date(Date.now() - 1);
    await expectSessionExpired(manager.rotate(opened.refreshToken, client));
  });

  it('signs out every device except the current one', async () => {
    const current = await manager.open('user-1', client);
    const other = await manager.open('user-1', client);

    await manager.revokeAllOf('user-1', current.familyId);

    expect(await repo.isFamilyActive(current.familyId)).toBe(true);
    expect(await repo.isFamilyActive(other.familyId)).toBe(false);
    expect(manager.forgotten).toEqual([other.familyId]);
  });

  it('ignores sign-out with an unknown token', async () => {
    await expect(manager.revokeByToken('unknown')).resolves.toBeUndefined();
    await expect(manager.revokeByToken(undefined)).resolves.toBeUndefined();
  });
});
