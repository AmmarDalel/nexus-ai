/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { toast } from 'sonner';
import i18n from '@i18n/index';

/* -------------------------------------------------------------------------- */
/*                        Success Notification Helper                         */
/* -------------------------------------------------------------------------- */

export function showSuccessNotification(message: string) {
  toast.success(message);
}

/* -------------------------------------------------------------------------- */
/*                         Error Notification Helper                          */
/* -------------------------------------------------------------------------- */

export function showErrorNotification(message: string) {
  toast.error(i18n.t('errors.errorTitle'), { description: message });
}
