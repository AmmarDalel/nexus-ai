import type { RenderedMail } from './layout';

/**
 * Email registry: each key is used as the job name in the "mail" queue.
 * To add an email: create `<name>.template.ts` exporting `(data) => RenderedMail` built with layout(),
 * then register it here, e.g. `welcome: welcomeTemplate`.
 */
export const MAIL_TEMPLATES = {} satisfies Record<string, (data: never) => RenderedMail>;

export type MailTemplateKey = keyof typeof MAIL_TEMPLATES;
export type MailData<K extends MailTemplateKey> = Parameters<(typeof MAIL_TEMPLATES)[K]>[0];
