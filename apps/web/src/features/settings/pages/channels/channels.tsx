/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, Plug, Unplug } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { CHANNELS, CHANNEL_META, type Channel } from '@nexus/shared';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  EmptyState,
  Skeleton,
  Spinner
} from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatDate } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { channelsQuery, settingsApi } from '../../api/settings.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const STATUS_VARIANT = {
  CONNECTED: 'success',
  PENDING_REVIEW: 'warning',
  ERROR: 'destructive',
  DISCONNECTED: 'muted'
} as const;

export function Channels() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(channelsQuery);
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: channelsQuery.queryKey });

  const connect = useMutation({
    mutationFn: async (channel: Channel) => {
      if (channel === 'WEB_CHAT') return settingsApi.createWebChat();
      // Meta : redirection vers l'écran d'autorisation, retour sur /settings/channels/meta/callback.
      const { url } = await settingsApi.metaAuthorize(channel);
      window.location.assign(url);
      return null;
    },
    onSuccess: (res) => res && invalidate(),
    onError: handleApiError
  });
  const disconnect = useMutation({
    mutationFn: settingsApi.disconnect,
    onSuccess: invalidate,
    onError: handleApiError
  });

  return (
    <Page
      title={t('settings.channels.title')}
      description={t('settings.channels.description')}
    >
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {CHANNELS.map((c) => (
          <Card key={c} className="gap-4">
            <span
              className="grid size-10 place-items-center rounded-xl text-white"
              style={{ backgroundColor: CHANNEL_META[c].color }}
            >
              <Plug className="size-5" />
            </span>
            <div>
              <p className="font-semibold">{CHANNEL_META[c].label}</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {t(`settings.channels.hints.${c}`)}
              </p>
            </div>
            <Button
              variant="outline"
              className="mt-auto"
              disabled={connect.isPending}
              onClick={() => connect.mutate(c)}
            >
              {connect.isPending && connect.variables === c && <Spinner />}{' '}
              {t('settings.channels.connect')}
            </Button>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t('settings.channels.connected')}</CardTitle>
        </CardHeader>
        {isPending ? (
          <Skeleton className="h-24" />
        ) : !data?.length ? (
          <EmptyState icon={<Plug />} title={t('settings.channels.empty')} />
        ) : (
          <ul className="divide-y">
            {data.map((ch) => (
              <li
                key={ch.id}
                className="flex flex-wrap items-center gap-3 py-3"
              >
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: CHANNEL_META[ch.channel].color }}
                  aria-hidden
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">
                    {ch.displayName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {CHANNEL_META[ch.channel].label} ·{' '}
                    {formatDate(ch.connectedAt)}
                    {ch.lastError && (
                      <span className="text-destructive">
                        {' '}
                        · {ch.lastError}
                      </span>
                    )}
                  </p>
                </div>
                {ch.channel === 'WEB_CHAT' && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      navigator.clipboard
                        .writeText(ch.externalAccountId)
                        .then(() => showSuccessNotification(t('common.copied')))
                    }
                    title={t('settings.channels.publicKey')}
                  >
                    <Copy /> {t('settings.channels.publicKey')}
                  </Button>
                )}
                <Badge variant={STATUS_VARIANT[ch.status]}>
                  {t(`settings.channels.statuses.${ch.status}`)}
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() =>
                    confirm(t('common.confirmDelete')) &&
                    disconnect.mutate(ch.id)
                  }
                >
                  <Unplug /> {t('settings.channels.disconnect')}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </Page>
  );
}
