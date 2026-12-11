/* -------------------------------------------------------------------------- */
/*                                 Formatting                                 */
/* -------------------------------------------------------------------------- */

import { MAIL_LOCALES, type MailLocale } from '../../i18n/locale';

/**
 * Time zone of the dates printed in emails. The recipient's own zone is unknown at send time, so
 * the zone is always written next to the time.
 */
const MAIL_TIME_ZONE = 'Europe/Paris';

/** "10 déc. 2026, 09:42 UTC+1". */
export function formatDateTime(iso: string, locale: MailLocale): string {
  return new Intl.DateTimeFormat(MAIL_LOCALES[locale].intl, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: MAIL_TIME_ZONE,
    timeZoneName: 'short',
  }).format(new Date(iso));
}

/** "14 décembre 2026". */
export function formatDate(iso: string, locale: MailLocale): string {
  return new Intl.DateTimeFormat(MAIL_LOCALES[locale].intl, {
    dateStyle: 'long',
    timeZone: MAIL_TIME_ZONE,
  }).format(new Date(iso));
}

// Order matters: Edge and Opera also announce Chrome, Chrome also announces Safari. The group
// captures the major version (Safari gives it in "Version/").
const BROWSERS: [RegExp, string][] = [
  [/Edg(?:e|A|iOS)?\/(\d+)/, 'Edge'],
  [/(?:OPR|Opera)\/(\d+)/, 'Opera'],
  [/(?:Firefox|FxiOS)\/(\d+)/, 'Firefox'],
  [/(?:Chrome|CriOS)\/(\d+)/, 'Chrome'],
  [/Version\/(\d+).*Safari\//, 'Safari'],
];
const SYSTEMS: [RegExp, string][] = [
  [/Windows/, 'Windows'],
  [/iPhone|iPad|iPod/, 'iOS'],
  [/Mac OS X|Macintosh/, 'macOS'],
  [/Android/, 'Android'],
  [/CrOS/, 'ChromeOS'],
  [/Linux/, 'Linux'],
];

/**
 * "Chrome 131 · Windows" from a user agent; null when nothing is recognized. No Windows version:
 * Windows 10 and 11 announce the same one.
 */
export function describeDevice(userAgent: string | null | undefined): string | null {
  if (!userAgent) return null;
  let browser: string | undefined;
  for (const [pattern, name] of BROWSERS) {
    const match = pattern.exec(userAgent);
    if (match) {
      browser = `${name} ${match[1]}`;
      break;
    }
  }
  const system = SYSTEMS.find(([pattern]) => pattern.test(userAgent))?.[1];
  const parts = [browser, system].filter(Boolean);
  return parts.length ? parts.join(' · ') : null;
}

/** IP address with its middle hidden: enough to recognize, nothing to reuse ("81.250.•••.12"). */
export function maskIp(ip: string | null | undefined): string | null {
  if (!ip) return null;
  const v4 = ip.replace(/^::ffff:/, '');
  const octets = v4.split('.');
  if (octets.length === 4) return `${octets[0]}.${octets[1]}.•••.${octets[3]}`;
  const groups = ip.split(':').filter(Boolean);
  return groups.length > 2 ? `${groups[0]}:${groups[1]}:•••` : ip;
}
