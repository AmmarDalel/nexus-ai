import { type MailLocale, translatorFor } from '../i18n';
import { button, type MailContext, note, paragraph, type RenderedMail, renderMail } from './kit';

export interface AccountExistsData {
  locale: MailLocale;
  name: string;
  signInUrl: string;
  resetPasswordUrl: string;
}

export function accountExistsTemplate(d: AccountExistsData, context: MailContext): RenderedMail {
  const { t, text } = translatorFor(d.locale);
  return renderMail(context, {
    locale: d.locale,
    subject: text('accountExists.subject'),
    preheader: text('accountExists.preheader'),
    badge: { label: text('accountExists.badge'), tone: 'brand' },
    title: text('accountExists.title'),
    body: [
      paragraph(t('accountExists.intro', { name: d.name })),
      button(text('accountExists.cta'), d.signInUrl),
      note(t('accountExists.forgot', { resetUrl: d.resetPasswordUrl })),
      note(t('accountExists.notYou')),
    ],
    reason: text('common.reason.account'),
  });
}
