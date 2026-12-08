import { layout, esc, paragraph, small, button, type RenderedMail } from './layout';

export type LoginLinkMailData = { name: string; url: string; device: string; ip: string };

export const loginLinkTemplate = (d: LoginLinkMailData): RenderedMail => ({
  subject: 'Confirmez votre connexion à Nexus AI',
  html: layout(
    'Confirmez votre connexion',
    paragraph(
      `Bonjour ${esc(d.name)}, une connexion a été demandée depuis <b>${esc(d.device)}</b> (${esc(d.ip)}).`,
    ) +
      button('Confirmer la connexion', d.url) +
      small('Ce lien expire dans 15 minutes. Si ce n’est pas vous, changez votre mot de passe.'),
  ),
});
