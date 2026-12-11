/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { createHash, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

/** Opaque secret for links and refresh tokens: 256 bits, URL-safe. */
export const randomToken = (): string => randomBytes(32).toString('base64url');

/** Numeric code typed by a human (platform sign-in), uniformly distributed. */
export const randomNumericCode = (digits = 6): string =>
  randomInt(0, 10 ** digits)
    .toString()
    .padStart(digits, '0');

/**
 * Storage form of a high-entropy secret. A fast hash is enough here (and allows lookups by hash):
 * slow hashing only matters for low-entropy secrets such as passwords.
 */
export const sha256 = (value: string): string => createHash('sha256').update(value).digest('hex');

/** Constant-time comparison of two hex digests. */
export function safeEqualHex(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && timingSafeEqual(left, right);
}

export const addMinutes = (date: Date, minutes: number) =>
  new Date(date.getTime() + minutes * 60_000);
export const addHours = (date: Date, hours: number) => addMinutes(date, hours * 60);
export const addDays = (date: Date, days: number) => addMinutes(date, days * 24 * 60);
