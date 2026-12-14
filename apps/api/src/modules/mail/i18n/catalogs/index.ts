import type { MailLocale } from '../locale';
import { ar } from './ar';
import { en } from './en';
import { fr, type MailCatalog } from './fr';

export type { MailCatalog } from './fr';

/** One catalog per language of the apps: a missing language does not compile. */
export const CATALOGS: Readonly<Record<MailLocale, MailCatalog>> = { fr, en, ar };

/** Every key of a catalog as a dotted path: 'passwordChanged.title', 'common.footer.help'… */
type Leaves<T, P extends string = ''> = {
  [K in keyof T & string]: T[K] extends string ? `${P}${K}` : Leaves<T[K], `${P}${K}.`>;
}[keyof T & string];

export type MailKey = Leaves<MailCatalog>;

/** The messages of a catalog by dotted key. */
export function flattenCatalog(catalog: MailCatalog): ReadonlyMap<string, string> {
  const messages = new Map<string, string>();
  const visit = (node: object, prefix: string) => {
    for (const [key, value] of Object.entries(node)) {
      if (typeof value === 'string') messages.set(prefix + key, value);
      else visit(value as object, `${prefix}${key}.`);
    }
  };
  visit(catalog, '');
  return messages;
}
