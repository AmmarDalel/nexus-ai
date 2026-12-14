// Test data of every email: fixed dates and values, so renders are stable (snapshots).

import type { MailLocale } from '../i18n';
import type { MailContext, MailData, MailTemplateKey, RenderedMail } from '.';
import { MAIL_TEMPLATES } from '.';

export const SAMPLE_CONTEXT: MailContext = { siteUrl: 'https://site.test' };

const trace = {
  at: '2026-12-10T09:42:00.000Z',
  ip: '81.250.17.12',
  userAgent: 'Mozilla/5.0 (Windows NT 10.0) Chrome/131.0 Safari/537.36',
};

export const SAMPLES: { [K in MailTemplateKey]: Omit<MailData<K>, 'locale'> } = {
  verifyEmail: { name: 'Inès', workspaceName: 'Lumen', url: 'https://app.test/verify?token=t' },
  accountExists: {
    name: 'Inès',
    signInUrl: 'https://app.test/sign-in',
    resetPasswordUrl: 'https://app.test/forgot',
  },
  resetPassword: { name: 'Inès', url: 'https://app.test/reset?token=t' },
  passwordChanged: {
    name: 'Inès',
    resetPasswordUrl: 'https://app.test/forgot',
    signedOutSessions: 3,
    ...trace,
  },
  invitation: {
    inviterName: 'Karim',
    workspaceName: 'Académie Lumen',
    memberCount: 7,
    sector: 'ONLINE_EDUCATION',
    role: 'AGENT',
    inviteeEmail: 'jules@lumen.test',
    expiresAt: '2026-12-17T09:42:00.000Z',
    url: 'https://app.test/invitation?token=t',
  },
  platformSignInCode: { name: 'Samir', code: '482913', ...trace },
};

type AnyTemplate = (data: unknown, context: MailContext) => RenderedMail;

/**
 * Renders a sample email. `templates` lets a test pass a registry loaded with other catalogs;
 * `data` and `context` override parts of the sample.
 */
export const renderSample = <K extends MailTemplateKey>(
  key: K,
  locale: MailLocale,
  templates: typeof MAIL_TEMPLATES = MAIL_TEMPLATES,
  data: Partial<MailData<K>> = {},
  context: Partial<MailContext> = {},
): RenderedMail =>
  (templates[key] as AnyTemplate)(
    { ...SAMPLES[key], ...data, locale },
    { ...SAMPLE_CONTEXT, ...context },
  );
