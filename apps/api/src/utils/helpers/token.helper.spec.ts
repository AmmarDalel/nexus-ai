import { addDays, randomNumericCode, randomToken, safeEqualHex, sha256 } from './token.helper';

describe('token helper', () => {
  it('generates distinct 256-bit URL-safe tokens', () => {
    const a = randomToken();
    expect(a).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(randomToken()).not.toBe(a);
  });

  it('generates zero-padded numeric codes', () => {
    for (let i = 0; i < 50; i++) expect(randomNumericCode()).toMatch(/^\d{6}$/);
  });

  it('compares digests in constant time', () => {
    expect(safeEqualHex(sha256('a'), sha256('a'))).toBe(true);
    expect(safeEqualHex(sha256('a'), sha256('b'))).toBe(false);
    expect(safeEqualHex(sha256('a'), 'abcd')).toBe(false);
  });

  it('adds days without mutating the input', () => {
    const now = new Date('2026-01-01T00:00:00Z');
    expect(addDays(now, 2).toISOString()).toBe('2026-01-03T00:00:00.000Z');
    expect(now.toISOString()).toBe('2026-01-01T00:00:00.000Z');
  });
});
