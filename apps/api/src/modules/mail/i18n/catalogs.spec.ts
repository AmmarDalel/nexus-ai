import { IntlMessageFormat } from 'intl-messageformat';
import type { MAIL_TEMPLATES, MailTemplateKey } from '../templates';
import { SAMPLES } from '../templates/templates.fixture';
import { CATALOGS, flattenCatalog } from './catalogs';
import { MAIL_LOCALES, type MailLocale } from './locale';

type Element = ReturnType<IntlMessageFormat['getAst']>[number];

// Element types of the ICU syntax tree (@formatjs/icu-messageformat-parser).
const LITERAL = 0;
const POUND = 7;
const TAG = 8;

/** Names of the values a message expects, including those inside plural and select branches. */
function argumentsOf(elements: Element[], names = new Set<string>()): Set<string> {
  for (const element of elements) {
    if (![LITERAL, POUND, TAG].includes(element.type) && 'value' in element) {
      names.add(element.value);
    }
    if ('options' in element) {
      for (const option of Object.values(element.options)) argumentsOf(option.value, names);
    }
  }
  return names;
}

/** What a translation must keep from the source: its values, bold parts and link targets. */
function structureOf(source: string, locale: MailLocale) {
  const ast = new IntlMessageFormat(source, MAIL_LOCALES[locale].intl).getAst();
  return {
    values: [...argumentsOf(ast)].sort(),
    bold: source.split('**').length - 1,
    links: [...source.matchAll(/\]\((\{\w+\})\)/g)].map(([, target]) => target).sort(),
    lineBreaks: source.split('\n').length - 1,
  };
}

const LOCALES = Object.keys(CATALOGS) as MailLocale[];
const SOURCE = flattenCatalog(CATALOGS.fr);

describe('mail catalogs', () => {
  it.each(LOCALES)('%s has exactly the keys of the French catalog', (locale) => {
    expect([...flattenCatalog(CATALOGS[locale]).keys()].sort()).toEqual([...SOURCE.keys()].sort());
  });

  it.each(LOCALES)('%s keeps the values, bold parts and links of every message', (locale) => {
    for (const [key, message] of flattenCatalog(CATALOGS[locale])) {
      expect({ key, ...structureOf(message, locale) }).toEqual({
        key,
        ...structureOf(SOURCE.get(key)!, 'fr'),
      });
    }
  });

  it.each(LOCALES)('%s uses the typographic apostrophe only (ICU escapes with \')', (locale) => {
    const straight = [...flattenCatalog(CATALOGS[locale])].filter(([, m]) => m.includes("'"));
    expect(straight.map(([key]) => key)).toEqual([]);
  });
});

/* -------------------------------------------------------------------------- */
/*                                Pseudo-locale                               */
/* -------------------------------------------------------------------------- */

const ACCENTED: Record<string, string> = { a: 'á', e: 'é', i: 'î', o: 'ö', u: 'ü', A: 'Å', E: 'É' };

/**
 * A message 40 % longer, with accents, markers at both ends and the ICU syntax intact: only the
 * text outside braces changes. Shows layouts that break on long languages and copy that bypasses
 * the catalogs (no markers).
 */
function pseudo(message: string): string {
  let depth = 0;
  const accented = [...message]
    .map((char) => {
      if (char === '{') depth++;
      if (char === '}') depth--;
      return depth === 0 ? (ACCENTED[char] ?? char) : char;
    })
    .join('');
  return `⟦${accented} ${'ééé '.repeat(Math.ceil(message.length * 0.1))}⟧`;
}

const pseudoCatalog = (node: object): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(node).map(([key, value]) => [
      key,
      typeof value === 'string' ? pseudo(value) : pseudoCatalog(value as object),
    ]),
  );

describe('mail templates in a pseudo-locale', () => {
  let templates: typeof MAIL_TEMPLATES;
  let render: typeof import('../templates/templates.fixture').renderSample;

  beforeAll(() => {
    // The English catalog is swapped for the pseudo one, in a fresh module registry.
    jest.isolateModules(() => {
      jest.doMock('./catalogs/en', () => ({ en: pseudoCatalog(CATALOGS.fr) }));
      ({ MAIL_TEMPLATES: templates } = jest.requireActual<typeof import('../templates')>(
        '../templates',
      ));
      ({ renderSample: render } = jest.requireActual<
        typeof import('../templates/templates.fixture')
      >('../templates/templates.fixture'));
    });
  });

  it.each(Object.keys(SAMPLES) as MailTemplateKey[])(
    '%s takes every text from the catalog, even 40 %% longer',
    (key) => {
      const mail = render(key, 'en', templates);
      expect(mail.subject).toMatch(/^⟦.*⟧$/);
      expect(mail.html).not.toMatch(/\{\w+\}|\*\*/);
      // Every line of words comes from the catalog (markers), except data rows and links.
      const words = mail.text.split('\n').filter((line) => /[a-z]{4}/i.test(line));
      expect(words.filter((line) => !/[⟦⟧]|https?:|·|: /.test(line))).toEqual([]);
    },
  );
});
