import { PasswordService } from './password.service';

describe('PasswordService', () => {
  const service = new PasswordService();

  beforeAll(() => service.onModuleInit());

  it('hashes with argon2id and verifies', async () => {
    const hash = await service.hash('Nexus-2026!');
    expect(hash.startsWith('$argon2id$')).toBe(true);
    expect(await service.verify(hash, 'Nexus-2026!')).toBe(true);
    expect(await service.verify(hash, 'nexus-2026!')).toBe(false);
  });

  it('rejects when no account exists, after a real verification', async () => {
    expect(await service.verify(null, 'anything')).toBe(false);
    expect(await service.verify(undefined, '')).toBe(false);
  });

  it('rejects a malformed stored hash instead of throwing', async () => {
    expect(await service.verify('not-a-hash', 'Nexus-2026!')).toBe(false);
  });
});
