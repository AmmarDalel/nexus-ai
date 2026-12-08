import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import { TRANSLATIONS_EN } from './en/common';
import { TRANSLATIONS_FR } from './fr/common';

export const LANGUAGES = ['fr', 'en'] as const;
export type Language = (typeof LANGUAGES)[number];

const stored = localStorage.getItem('nexus-language');
const initial: Language = stored === 'en' ? 'en' : 'fr';

i18n.use(initReactI18next).init({
  resources: {
    en: { translation: TRANSLATIONS_EN },
    fr: { translation: TRANSLATIONS_FR }
  },
  lng: initial,
  fallbackLng: 'fr',
  interpolation: { escapeValue: false }
});

i18n.on('languageChanged', (lng) => {
  localStorage.setItem('nexus-language', lng);
  document.documentElement.lang = lng;
});
document.documentElement.lang = initial;

export function isRTL() {
  return ['ar', 'fa', 'he'].includes(i18n.language);
}

export default i18n;
