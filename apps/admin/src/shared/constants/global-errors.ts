/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ERROR_I18N_KEYS } from '@nexus/shared';
import i18n from '@i18n/index';

/* -------------------------------------------------------------------------- */
/*                               Global Errors                                */
/* -------------------------------------------------------------------------- */

/**
 * Codes d'erreur de l'API → message traduit.
 * Généré depuis le catalogue unique de @nexus/shared : un code ajouté côté API est disponible ici.
 */
const GLOBAL_ERRORS = Object.entries(ERROR_I18N_KEYS).map(([code, key]) => ({
  code: Number(code),
  message: () => i18n.t(key)
}));

export default GLOBAL_ERRORS;
