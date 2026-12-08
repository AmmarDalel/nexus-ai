/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { ERROR_I18N_KEYS } from '@nexus/shared';
import i18n from '@i18n/index';

/* -------------------------------------------------------------------------- */
/*                               Global Errors                                */
/* -------------------------------------------------------------------------- */

/**
 * API error codes → translated message.
 * Derived from the single @nexus/shared catalog: a code added on the API side is available here.
 */
const GLOBAL_ERRORS = Object.entries(ERROR_I18N_KEYS).map(([code, key]) => ({
  code: Number(code),
  message: () => i18n.t(key)
}));

export default GLOBAL_ERRORS;
