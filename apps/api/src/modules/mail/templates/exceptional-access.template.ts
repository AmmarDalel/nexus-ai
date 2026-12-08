import { layout, esc, paragraph, type RenderedMail } from './layout';

export type ExceptionalAccessMailData = { workspace: string; ticket: string; minutes: number };

export const exceptionalAccessTemplate = (d: ExceptionalAccessMailData): RenderedMail => ({
  subject: 'Accès exceptionnel du support Nexus AI',
  html: layout(
    'Accès exceptionnel accordé',
    paragraph(
      `L’équipe Nexus AI accède à l’espace <b>${esc(d.workspace)}</b> pour le ticket <b>${esc(d.ticket)}</b>, pendant ${d.minutes} minutes, en lecture seule. Chaque action est journalisée.`,
    ),
  ),
});
