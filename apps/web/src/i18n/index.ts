/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { TRANSLATIONS_AR } from './ar/common';
import { TRANSLATIONS_EN } from './en/common';
import { TRANSLATIONS_FR } from './fr/common';

/* -------------------------------------------------------------------------- */
/*                                 Languages                                  */
/* -------------------------------------------------------------------------- */

export type Direction = 'ltr' | 'rtl';

type LanguageConfig = {
  /** Name in the language itself, shown in the picker. */
  label: string;
  dir: Direction;
  /** Intl locale for dates and numbers (ar-MA: Latin digits). */
  locale: string;
};

/** Single source of truth: adding a language = one entry here + its translation file. */
export const LANGUAGES = {
  fr: { label: 'Français', dir: 'ltr', locale: 'fr-FR' },
  en: { label: 'English', dir: 'ltr', locale: 'en-GB' },
  ar: { label: 'العربية', dir: 'rtl', locale: 'ar-MA' }
} as const satisfies Record<string, LanguageConfig>;

export type Language = keyof typeof LANGUAGES;

export const DEFAULT_LANGUAGE: Language = 'fr';

const STORAGE_KEY = 'nexus-language';

const isLanguage = (value: unknown): value is Language =>
  typeof value === 'string' && Object.hasOwn(LANGUAGES, value);

/** Active language, always one of the supported languages. */
export const currentLanguage = (): Language =>
  isLanguage(i18n.resolvedLanguage) ? i18n.resolvedLanguage : DEFAULT_LANGUAGE;

/** lang and dir on <html>: screen readers, hyphenation, text direction and Tailwind rtl: variants. */
function applyToDocument(language: Language) {
  const root = document.documentElement;
  root.lang = language;
  root.dir = LANGUAGES[language].dir;
}

/* -------------------------------------------------------------------------- */
/*                                   Setup                                    */
/* -------------------------------------------------------------------------- */

const stored = localStorage.getItem(STORAGE_KEY);
const initial: Language = isLanguage(stored) ? stored : DEFAULT_LANGUAGE;

void i18n.use(initReactI18next).init({
  resources: {
    fr: { translation: TRANSLATIONS_FR },
    en: { translation: TRANSLATIONS_EN },
    ar: { translation: TRANSLATIONS_AR }
  },
  lng: initial,
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: Object.keys(LANGUAGES),
  interpolation: { escapeValue: false }
});

applyToDocument(initial);

i18n.on('languageChanged', (lng) => {
  if (!isLanguage(lng)) return;
  localStorage.setItem(STORAGE_KEY, lng);
  applyToDocument(lng);
});

export default i18n;
