import { SIGN_UP_REQUEST_TTL_HOURS } from 'src/utils/constants/auth.constant';
import { type MailLocale, translatorFor } from '../i18n';
import { button, type MailContext, note, paragraph, type RenderedMail, renderMail } from './kit';

export interface VerifyEmailData {
  locale: MailLocale;
  name: string;
  workspaceName: string;
  url: string;
}

export function verifyEmailTemplate(d: VerifyEmailData, context: MailContext): RenderedMail {
  const { t, text } = translatorFor(d.locale);
  const values = { name: d.name, workspace: d.workspaceName, hours: SIGN_UP_REQUEST_TTL_HOURS };
  return renderMail(context, {
    locale: d.locale,
    subject: text('verifyEmail.subject'),
    preheader: text('verifyEmail.preheader', values),
    title: text('verifyEmail.title'),
    body: [
      paragraph(t('verifyEmail.intro', values)),
      button(text('verifyEmail.cta'), d.url),
      note(t('verifyEmail.validity', values)),
      note(t('verifyEmail.ignore')),
    ],
    fallbackUrl: d.url,
    reason: text('common.reason.signUp'),
  });
}
