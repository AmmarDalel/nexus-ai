import { layout, esc, paragraph, type RenderedMail } from './layout';

export type PasswordChangedMailData = { name: string };

export const passwordChangedTemplate = (d: PasswordChangedMailData): RenderedMail => ({
  subject: 'Votre mot de passe a été modifié',
  html: layout(
    'Mot de passe modifié',
    paragraph(
      `Bonjour ${esc(d.name)}, votre mot de passe vient d’être modifié et vos autres sessions ont été fermées. Si vous n’êtes pas à l’origine de ce changement, contactez-nous immédiatement.`,
    ),
  ),
});
