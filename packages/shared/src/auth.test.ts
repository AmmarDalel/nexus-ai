import { describe, expect, it } from 'vitest';
import { isSafeDisplayName } from './auth';

describe('display names', () => {
  it('accepts real person and company names, in any script', () => {
    for (const name of [
      'Inès Moreau',
      'Académie Lumen',
      "O'Neil & Sons",
      'Dr. J.R. Smith',
      'Studio 4.0 (Paris)',
      'مدرسة النور',
    ])
      expect(isSafeDisplayName(name)).toBe(true);
  });

  it('refuses links, addresses, markup and control characters', () => {
    for (const name of [
      'Support https://evil.example',
      'Visit www.evil.example',
      'help@evil.example',
      '<b>Urgent</b>',
      'Acme\nYour account is suspended',
      'Acme‮gnp.exe',
    ])
      expect(isSafeDisplayName(name)).toBe(false);
  });
});
