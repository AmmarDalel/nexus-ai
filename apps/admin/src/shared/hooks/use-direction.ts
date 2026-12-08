import { useTranslation } from 'react-i18next';
import { type Direction, LANGUAGES, currentLanguage } from '@i18n/index';

/** Text direction of the active language; updates when the language changes. */
export function useDirection(): Direction {
  useTranslation();
  return LANGUAGES[currentLanguage()].dir;
}
