import { type MailLocale, translatorFor } from '../i18n';
import {
  button,
  callout,
  type ClientTrace,
  clientDetails,
  type MailContext,
  paragraph,
  type RenderedMail,
  renderMail,
} from './kit';

export interface PasswordChangedData extends ClientTrace {
  locale: MailLocale;
  name: string;
  /** Where to choose a new password if the change was not the owner's. */
  resetPasswordUrl: string;
  /** Devices signed out by the change (the one that made it stays signed in). */
  signedOutSessions: number;
}

export function passwordChangedTemplate(
  d: PasswordChangedData,
  context: MailContext,
): RenderedMail {
  const i18n = translatorFor(d.locale);
  const { t, text } = i18n;
  return renderMail(context, {
    locale: d.locale,
    subject: text('passwordChanged.subject'),
    preheader: text('passwordChanged.preheader'),
    badge: { label: text('passwordChanged.badge'), tone: 'danger' },
    title: text('passwordChanged.title'),
    body: [
      paragraph(t('passwordChanged.intro', { name: d.name })),
      clientDetails(
        i18n,
        d,
        d.signedOutSessions > 0
          ? [[text('passwordChanged.signedOut'), String(d.signedOutSessions)]]
          : [],
      ),
      paragraph(t('passwordChanged.expected')),
      callout(t('passwordChanged.notYou'), 'danger'),
      button(text('passwordChanged.cta'), d.resetPasswordUrl, 'danger'),
    ],
    reason: text('common.reason.account'),
  });
}
