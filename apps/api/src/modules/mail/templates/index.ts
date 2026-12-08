import { verifyEmailTemplate } from './verify-email.template';
import { loginLinkTemplate } from './login-link.template';
import { resetPasswordTemplate } from './reset-password.template';
import { passwordChangedTemplate } from './password-changed.template';
import { invitationTemplate } from './invitation.template';
import { welcomeTemplate } from './welcome.template';
import { exceptionalAccessTemplate } from './exceptional-access.template';
import { workspaceSuspendedTemplate } from './workspace-suspended.template';
import { platformCodeTemplate } from './platform-code.template';

/** Registre des emails : la clé sert de nom de job dans la file « mail ». */
export const MAIL_TEMPLATES = {
  'verify-email': verifyEmailTemplate,
  'login-link': loginLinkTemplate,
  'reset-password': resetPasswordTemplate,
  'password-changed': passwordChangedTemplate,
  invitation: invitationTemplate,
  welcome: welcomeTemplate,
  'exceptional-access': exceptionalAccessTemplate,
  'workspace-suspended': workspaceSuspendedTemplate,
  'platform-code': platformCodeTemplate,
} as const;

export type MailTemplateKey = keyof typeof MAIL_TEMPLATES;
export type MailData<K extends MailTemplateKey> = Parameters<(typeof MAIL_TEMPLATES)[K]>[0];
