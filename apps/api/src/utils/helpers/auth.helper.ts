/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { CookieOptions, Request } from 'express';
import { hashSync } from 'bcryptjs';
import { DEVICE_COOKIE, REFRESH_TOKEN_TTL_DAYS } from 'src/utils/constants/app-security.constant';
import type { ClientMeta } from 'src/utils/interfaces/auth-user.interface';

/* -------------------------------------------------------------------------- */
/*                                  Helpers                                   */
/* -------------------------------------------------------------------------- */

let dummyHash: string | undefined;

/** Hash factice comparé quand l'utilisateur n'existe pas : temps de réponse constant (anti-énumération). */
export function getDummyHash(rounds: number): string {
  dummyHash ??= hashSync('nexus-ai-dummy-password', rounds);
  return dummyHash;
}

export function clientMeta(req: Request): ClientMeta {
  return {
    deviceId: (req.cookies as Record<string, string> | undefined)?.[DEVICE_COOKIE],
    ip: req.ip,
    userAgent: req.headers['user-agent'],
  };
}

export function refreshCookieOptions(secure: boolean, prefix: string): CookieOptions {
  return {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: `/${prefix}/auth`,
    maxAge: REFRESH_TOKEN_TTL_DAYS * 864e5,
  };
}

export function deviceCookieOptions(secure: boolean): CookieOptions {
  return { httpOnly: true, secure, sameSite: 'lax', path: '/', maxAge: 365 * 864e5 };
}

export function describeDevice(ua?: string): string {
  if (!ua) return 'un appareil inconnu';
  const browser = /Edg\//.test(ua)
    ? 'Edge'
    : /Chrome\//.test(ua)
      ? 'Chrome'
      : /Firefox\//.test(ua)
        ? 'Firefox'
        : /Safari\//.test(ua)
          ? 'Safari'
          : 'Navigateur';
  const os = /Windows/.test(ua)
    ? 'Windows'
    : /Mac OS/.test(ua)
      ? 'macOS'
      : /Android/.test(ua)
        ? 'Android'
        : /iPhone|iPad/.test(ua)
          ? 'iOS'
          : /Linux/.test(ua)
            ? 'Linux'
            : 'OS inconnu';
  return `${browser} sur ${os}`;
}
