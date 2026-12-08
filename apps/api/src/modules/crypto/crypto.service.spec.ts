import { ConfigService } from '@nestjs/config';
import { CryptoService } from './crypto.service';

describe('CryptoService', () => {
  const config = {
    getOrThrow: () => Buffer.alloc(32, 7).toString('base64'),
  } as unknown as ConfigService;
  const crypto = new CryptoService(config);

  it('encrypts then decrypts', () => {
    const secret = crypto.encryptJson({ accessToken: 'EAAG…' });
    expect(secret).not.toContain('EAAG');
    expect(crypto.decryptJson<{ accessToken: string }>(secret).accessToken).toBe('EAAG…');
  });

  it('rejects a tampered secret', () => {
    const [iv, tag] = crypto.encrypt('x').split('.');
    expect(() => crypto.decrypt(`${iv}.${tag}.AAAA`)).toThrow();
  });
});
