/* -------------------------------------------------------------------------- */
/*                                 Translator                                 */
/* -------------------------------------------------------------------------- */

import { IntlMessageFormat } from 'intl-messageformat';
import { type Copy, plain, type RichValues } from '../templates/kit/rich-text';
import { CATALOGS, flattenCatalog, type MailKey } from './catalogs';
import { MAIL_LOCALES, type MailLocale, type TextDirection } from './locale';

/**
 * The copy of the emails in one language: the only way templates get their text. Its functions
 * hold no `this`, so they can be destructured: `const { t, text } = translatorFor(locale)`.
 */
export interface Translator {
  readonly locale: MailLocale;
  readonly dir: TextDirection;
  /** A message with its markup, for the blocks that style it (paragraph, note, callout). */
  readonly t: (key: MailKey, values?: RichValues) => Copy;
  /** A message as plain text: subject, preheader, title, labels. */
  readonly text: (key: MailKey, values?: RichValues) => string;
}

/**
 * Text values never go through ICU: they are put back as `{name}`, so rich() inserts and escapes
 * them last, after the markup. A name or a workspace can never add bold text, a link or HTML.
 * Numbers do go through ICU: plurals need them, and they get the separators of the language.
 */
const deferTextValues = (values: RichValues) =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === 'number' ? value : `{${name}}`,
    ]),
  );

function createTranslator(locale: MailLocale): Translator {
  const { intl, dir } = MAIL_LOCALES[locale];
  const messages = flattenCatalog(CATALOGS[locale]);
  // Messages are compiled on first use, then reused for every email of the process.
  const compiled = new Map<string, IntlMessageFormat>();

  const compile = (key: MailKey): IntlMessageFormat => {
    let message = compiled.get(key);
    if (!message) {
      const source = messages.get(key);
      if (source === undefined) throw new Error(`Email i18n: no message "${key}" in "${locale}"`);
      message = new IntlMessageFormat(source, intl);
      compiled.set(key, message);
    }
    return message;
  };

  const t = (key: MailKey, values: RichValues = {}): Copy => {
    const message = compile(key);
    try {
      return { source: String(message.format(deferTextValues(values))), values };
    } catch (error) {
      throw new Error(
        `Email i18n: cannot write "${key}" in "${locale}": ${(error as Error).message}`,
        { cause: error },
      );
    }
  };

  return { locale, dir, t, text: (key, values) => plain(t(key, values)) };
}

const translators = new Map<MailLocale, Translator>();

export function translatorFor(locale: MailLocale): Translator {
  let translator = translators.get(locale);
  if (!translator) {
    translator = createTranslator(locale);
    translators.set(locale, translator);
  }
  return translator;
}
