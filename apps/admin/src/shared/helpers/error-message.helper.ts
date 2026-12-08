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

/** Translated message of an API error code. */
export const getErrorMessage = (code: number): string => {
  const errorEntry = GLOBAL_ERRORS.find((error) => error.code === code);
  return errorEntry ? errorEntry.message() : i18n.t('errors.unknown');
};

/** Human-readable message for any error returned by an API call. */
export function getApiErrorMessage(error: unknown): string {
  const body = error as Partial<ApiErrorResponseBody> & { type?: string };
  if (body?.type === 'ERR_NETWORK') return i18n.t('errors.network');
  if (body?.error) {
    const { code, errors } = body.error;
    // Validation (1003): the first specific backend message is more useful than the generic one.
    if (code === 1003 && errors && errors.length > 0) return errors[0];
    return getErrorMessage(code);
  }
  return i18n.t('errors.unknown');
}

/** API error code, if any (useful to handle a specific case). */
export const getApiErrorCode = (error: unknown): number | null =>
  (error as Partial<ApiErrorResponseBody>)?.error?.code ?? null;

/** Shows the error in a toast notification. */
export function handleApiError(error: unknown) {
  showErrorNotification(getApiErrorMessage(error));
}
