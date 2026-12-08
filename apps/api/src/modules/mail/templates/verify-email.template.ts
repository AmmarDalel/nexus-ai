import { layout, esc, paragraph, small, codeBlock, type RenderedMail } from './layout';

export type VerifyEmailMailData = { name: string; code: string };

export const verifyEmailTemplate = (d: VerifyEmailMailData): RenderedMail => ({
  subject: `${d.code} est votre code Nexus AI`,
  html: layout(
    'Vérifiez votre adresse email',
    paragraph(`Bonjour ${esc(d.name)}, saisissez ce code pour activer votre compte :`) +
      codeBlock(d.code) +
      small('Ce code expire dans 15 minutes.'),
  ),
});
