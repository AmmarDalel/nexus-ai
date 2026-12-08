import { layout, esc, paragraph, button, type RenderedMail } from './layout';

export type WelcomeMailData = { name: string; workspace: string; url: string };

export const welcomeTemplate = (d: WelcomeMailData): RenderedMail => ({
  subject: `Bienvenue sur ${d.workspace}`,
  html: layout(
    'Votre espace est prêt',
    paragraph(
      `Bonjour ${esc(d.name)}, connectez un premier canal et votre assistant IA répond en quelques minutes.`,
    ) + button('Ouvrir Nexus AI', d.url),
  ),
});
