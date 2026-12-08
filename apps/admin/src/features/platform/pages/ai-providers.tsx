/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Cpu, KeyRound } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  Input,
  NativeSelect,
  Skeleton,
  Spinner,
  Switch
} from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import {
  platformApi,
  providersQuery,
  type AiProvider
} from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const LABELS: Record<string, string> = {
  anthropic: 'Anthropic',
  openai: 'OpenAI'
};

function ProviderCard({
  provider,
  others
}: {
  provider: AiProvider;
  others: string[];
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [defaultModel, setDefaultModel] = useState(provider.defaultModel);
  const [fallback, setFallback] = useState(provider.fallback ?? '');
  const [apiKey, setApiKey] = useState('');

  const update = useMutation({
    mutationFn: (body: Parameters<typeof platformApi.updateProvider>[1]) =>
      platformApi.updateProvider(provider.provider, body),
    onSuccess: () => {
      setApiKey('');
      queryClient.invalidateQueries({ queryKey: providersQuery.queryKey });
      showSuccessNotification(t('common.saved'));
    },
    onError: handleApiError
  });

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl bg-accent text-accent-foreground">
            <Cpu className="size-5" />
          </span>
          <div>
            <CardTitle>
              {LABELS[provider.provider] ?? provider.provider}
            </CardTitle>
            <Badge
              variant={provider.hasApiKey ? 'success' : 'warning'}
              className="mt-1"
            >
              <KeyRound className="size-3" />{' '}
              {t(provider.hasApiKey ? 'providers.hasKey' : 'providers.noKey')}
            </Badge>
          </div>
        </div>
        <Switch
          checked={provider.enabled}
          onCheckedChange={(enabled) => update.mutate({ enabled })}
          aria-label={
            provider.enabled ? t('common.enabled') : t('common.disabled')
          }
        />
      </CardHeader>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id={`${provider.provider}-model`}
          label={t('providers.defaultModel')}
        >
          <Input
            value={defaultModel}
            onChange={(e) => setDefaultModel(e.target.value)}
          />
        </FormField>
        <FormField
          id={`${provider.provider}-fallback`}
          label={t('providers.fallback')}
        >
          <NativeSelect
            value={fallback}
            onChange={(e) => setFallback(e.target.value)}
          >
            <option value="">{t('common.none')}</option>
            {others.map((o) => (
              <option key={o} value={o}>
                {LABELS[o] ?? o}
              </option>
            ))}
          </NativeSelect>
        </FormField>
      </div>
      <FormField
        id={`${provider.provider}-key`}
        label={t('providers.apiKey')}
        hint={t('providers.apiKeyHint')}
      >
        <Input
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
        />
      </FormField>
      <Button
        className="self-end"
        disabled={update.isPending}
        onClick={() =>
          update.mutate({
            defaultModel,
            fallback: fallback || undefined,
            apiKey: apiKey || undefined
          })
        }
      >
        {update.isPending && <Spinner />} {t('common.save')}
      </Button>
    </Card>
  );
}

export function AiProviders() {
  const { t } = useTranslation();
  const { data, isPending } = useQuery(providersQuery);
  return (
    <Page title={t('providers.title')} description={t('providers.description')}>
      {isPending ? (
        <Skeleton className="h-64" />
      ) : (
        <div className="grid items-start gap-4 lg:grid-cols-2">
          {data?.map((p) => (
            <ProviderCard
              key={p.provider}
              provider={p}
              others={data
                .filter((o) => o.provider !== p.provider)
                .map((o) => o.provider)}
            />
          ))}
        </div>
      )}
    </Page>
  );
}
