import { layout, esc, paragraph, small, type RenderedMail } from './layout';

export type WorkspaceSuspendedMailData = { workspace: string; reason: string };

export const workspaceSuspendedTemplate = (d: WorkspaceSuspendedMailData): RenderedMail => ({
  subject: `Votre espace ${d.workspace} est suspendu`,
  html: layout(
    'Espace suspendu',
    paragraph(`L’espace <b>${esc(d.workspace)}</b> est suspendu. Motif : ${esc(d.reason)}.`) +
      small('Vos données sont conservées. Contactez le support pour le réactiver.'),
  ),
});
