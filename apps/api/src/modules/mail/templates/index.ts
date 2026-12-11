import { accountExistsTemplate } from './account-exists.template';
import { invitationTemplate } from './invitation.template';
import type { MailContext, RenderedMail } from './kit';
import { passwordChangedTemplate } from './password-changed.template';
import { platformSignInCodeTemplate } from './platform-sign-in-code.template';
import { resetPasswordTemplate } from './reset-password.template';
import { verifyEmailTemplate } from './verify-email.template';

/**
 * Email registry: each key is used as the job name in the "mail" queue.
 * To add an email: write its copy in every catalog of ../i18n (French first: it defines the keys),
 * create `<name>.template.ts` exporting `(data, context) => RenderedMail`, built with renderMail(),
 * the blocks of ./kit and translatorFor(), then register it here.
 */
export const MAIL_TEMPLATES = {
  verifyEmail: verifyEmailTemplate,
  accountExists: accountExistsTemplate,
  resetPassword: resetPasswordTemplate,
  passwordChanged: passwordChangedTemplate,
  invitation: invitationTemplate,
  platformSignInCode: platformSignInCodeTemplate,
} satisfies Record<string, (data: never, context: MailContext) => RenderedMail>;

export type MailTemplateKey = keyof typeof MAIL_TEMPLATES;
export type MailData<K extends MailTemplateKey> = Parameters<(typeof MAIL_TEMPLATES)[K]>[0];
export type { MailContext, RenderedMail } from './kit';
export { type MailLocale, resolveMailLocale } from '../i18n';
