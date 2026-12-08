import { layout, esc, paragraph, small, button, type RenderedMail } from './layout';

export type InvitationMailData = { inviter: string; workspace: string; role: string; url: string };

export const invitationTemplate = (d: InvitationMailData): RenderedMail => ({
  subject: `${d.inviter} vous invite sur ${d.workspace}`,
  html: layout(
    `Rejoignez ${d.workspace}`,
    paragraph(
      `${esc(d.inviter)} vous invite à rejoindre l’espace <b>${esc(d.workspace)}</b> en tant que <b>${esc(d.role)}</b>.`,
    ) +
      button('Accepter l’invitation', d.url) +
      small('Cette invitation expire dans 7 jours.'),
  ),
});
