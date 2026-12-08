import { layout, esc, paragraph, small, button, type RenderedMail } from './layout';

export type ResetPasswordMailData = { name: string; url: string };

export const resetPasswordTemplate = (d: ResetPasswordMailData): RenderedMail => ({
  subject: 'Réinitialisez votre mot de passe',
  html: layout(
    'Nouveau mot de passe',
    paragraph(`Bonjour ${esc(d.name)}, cliquez ci-dessous pour choisir un nouveau mot de passe.`) +
      button('Choisir un mot de passe', d.url) +
      small('Ce lien expire dans 30 minutes et ne fonctionne qu’une fois.'),
  ),
});
