/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ApiErrorResponseBody } from '@nexus/shared';
import GLOBAL_ERRORS from '@shared/constants/global-errors';
import i18n from '@i18n/index';
import { showErrorNotification } from './show-notification.helper';

/* -------------------------------------------------------------------------- */
/*                                   Helper                                   */
/* -------------------------------------------------------------------------- */

/** Message traduit d'un code d'erreur de l'API. */
export const getErrorMessage = (code: number): string => {
  const errorEntry = GLOBAL_ERRORS.find((error) => error.code === code);
  return errorEntry ? errorEntry.message() : i18n.t('errors.unknown');
};

/** Message lisible pour n'importe quelle erreur reçue d'un appel API. */
export function getApiErrorMessage(error: unknown): string {
  const body = error as Partial<ApiErrorResponseBody> & { type?: string };
  if (body?.type === 'ERR_NETWORK') return i18n.t('errors.network');
  if (body?.error) {
    const { code, errors } = body.error;
    // Validation (1003) : le premier message précis du backend est plus utile que le message générique.
    if (code === 1003 && errors && errors.length > 0) return errors[0];
    return getErrorMessage(code);
  }
  return i18n.t('errors.unknown');
}

/** Code d'erreur de l'API, s'il existe (utile pour réagir à un cas précis). */
export const getApiErrorCode = (error: unknown): number | null =>
  (error as Partial<ApiErrorResponseBody>)?.error?.code ?? null;

/** Affiche l'erreur dans une notification. */
export function handleApiError(error: unknown) {
  showErrorNotification(getApiErrorMessage(error));
}
