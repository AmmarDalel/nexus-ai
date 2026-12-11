/* -------------------------------------------------------------------------- */
/*                                Mail locales                                */
/* -------------------------------------------------------------------------- */

import { Logger } from '@nestjs/common';
import type { SupportedLocale } from '@nexus/shared';

/** Emails exist in every language of the apps: a new app language needs its email catalog. */
export type MailLocale = SupportedLocale;
export type TextDirection = 'ltr' | 'rtl';

export const DEFAULT_MAIL_LOCALE: MailLocale = 'fr';

/**
 * How each language is written and formatted. The Intl locales are those of the apps, so a date
 * reads the same in the dashboard and in an email (ar-MA: Latin digits).
 */
export const MAIL_LOCALES = {
  fr: { intl: 'fr-FR', dir: 'ltr' },
  en: { intl: 'en-GB', dir: 'ltr' },
  ar: { intl: 'ar-MA', dir: 'rtl' },
} as const satisfies Record<MailLocale, { intl: string; dir: TextDirection }>;

const logger = new Logger('MailLocale');

export const isMailLocale = (value: unknown): value is MailLocale =>
  typeof value === 'string' && Object.hasOwn(MAIL_LOCALES, value);

/**
 * The language to write an email in, from a stored preference ("fr", "en-US", "AR"…).
 * Anything unsupported falls back to French, and the fallback is logged: an email in the wrong
 * language is a bug to see, not to guess.
 */
export function resolveMailLocale(preference: string | null | undefined): MailLocale {
  const language = preference?.trim().toLowerCase().split(/[-_]/)[0];
  if (isMailLocale(language)) return language;
  logger.warn(
    `No email language for "${preference ?? 'none'}": falling back to "${DEFAULT_MAIL_LOCALE}"`,
  );
  return DEFAULT_MAIL_LOCALE;
}
