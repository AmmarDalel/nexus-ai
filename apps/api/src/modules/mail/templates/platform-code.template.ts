import { layout, esc, paragraph, small, codeBlock, type RenderedMail } from './layout';

export type PlatformCodeMailData = { name: string; code: string };

export const platformCodeTemplate = (d: PlatformCodeMailData): RenderedMail => ({
  subject: `${d.code} · Console Nexus AI`,
  html: layout(
    'Code de connexion à la console',
    paragraph(`Bonjour ${esc(d.name)}, voici votre code :`) +
      codeBlock(d.code) +
      small('Valable 10 minutes.'),
  ),
});
