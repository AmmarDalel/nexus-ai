/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef } from 'react';
import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { useTranslation } from 'react-i18next';
import { Spinner } from '@shared/components/ui';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { settingsApi } from '../../api/settings.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_private/settings/channels/meta/callback');

/** Retour de l'autorisation Meta : enregistre la connexion puis revient à la liste des canaux. */
export function MetaCallback() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { code, state } = route.useSearch();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    done.current = true;
    settingsApi
      .metaCallback({ code, state })
      .then(() => showSuccessNotification(t('settings.channels.metaDone')))
      .catch(handleApiError)
      .finally(() => navigate({ to: '/settings/channels' }));
  }, [code, state, navigate, t]);

  return (
    <div className="grid min-h-[60vh] place-items-center">
      <p className="flex items-center gap-3 text-sm text-muted-foreground">
        <Spinner className="text-primary" />{' '}
        {t('settings.channels.metaPending')}
      </p>
    </div>
  );
}
