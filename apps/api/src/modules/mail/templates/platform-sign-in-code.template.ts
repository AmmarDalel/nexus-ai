import { ONE_TIME_TOKEN_TTL_MINUTES } from 'src/utils/constants/auth.constant';
import { type MailLocale, translatorFor } from '../i18n';
import {
  callout,
  type ClientTrace,
  clientDetails,
  codeTiles,
  type MailContext,
  paragraph,
  type RenderedMail,
  renderMail,
} from './kit';

export interface PlatformSignInCodeData extends ClientTrace {
  locale: MailLocale;
  name: string;
  code: string;
}

export function platformSignInCodeTemplate(
  d: PlatformSignInCodeData,
  context: MailContext,
): RenderedMail {
  const i18n = translatorFor(d.locale);
  const { t, text } = i18n;
  const values = { name: d.name, minutes: ONE_TIME_TOKEN_TTL_MINUTES.PLATFORM_SIGN_IN };
  return renderMail(context, {
    locale: d.locale,
    subject: text('platformSignInCode.subject'),
    preheader: text('platformSignInCode.preheader', values),
    badge: { label: text('platformSignInCode.badge'), tone: 'warning' },
    title: text('platformSignInCode.title'),
    body: [
      paragraph(t('platformSignInCode.intro', values)),
      codeTiles(d.code),
      paragraph(t('platformSignInCode.validity', values)),
      clientDetails(i18n, d),
      callout(t('platformSignInCode.notYou'), 'warning'),
    ],
    reason: text('common.reason.platform'),
  });
}
