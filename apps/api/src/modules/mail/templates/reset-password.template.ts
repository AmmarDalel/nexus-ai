import { ONE_TIME_TOKEN_TTL_MINUTES } from 'src/utils/constants/auth.constant';
import { type MailLocale, translatorFor } from '../i18n';
import { button, type MailContext, note, paragraph, type RenderedMail, renderMail } from './kit';

export interface ResetPasswordData {
  locale: MailLocale;
  name: string;
  url: string;
}

export function resetPasswordTemplate(d: ResetPasswordData, context: MailContext): RenderedMail {
  const { t, text } = translatorFor(d.locale);
  const values = { name: d.name, minutes: ONE_TIME_TOKEN_TTL_MINUTES.PASSWORD_RESET };
  return renderMail(context, {
    locale: d.locale,
    subject: text('resetPassword.subject'),
    preheader: text('resetPassword.preheader', values),
    title: text('resetPassword.title'),
    body: [
      paragraph(t('resetPassword.intro', values)),
      button(text('resetPassword.cta'), d.url),
      note(t('resetPassword.validity', values)),
    ],
    fallbackUrl: d.url,
    reason: text('common.reason.account'),
  });
}
