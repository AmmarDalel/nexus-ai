/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  NativeSelect,
  Spinner,
  Switch,
  Textarea
} from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import Loading from '@shared/components/loading';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatPercent } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import {
  assistantQuery,
  updateAssistant,
  type Assistant as AssistantConfig
} from '../api/assistant.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const LANGUAGES = ['auto', 'fr', 'en', 'ar', 'es'];
const MODELS: Record<AssistantConfig['provider'], string[]> = {
  anthropic: ['claude-sonnet-5-5', 'claude-haiku-5-5', 'claude-opus-5-5'],
  openai: ['gpt-5', 'gpt-5-mini']
};

export function Assistant() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data } = useQuery(assistantQuery);
  const [form, setForm] = useState<AssistantConfig>();

  useEffect(() => {
    if (data) setForm(data);
  }, [data]);

  const mutation = useMutation({
    mutationFn: updateAssistant,
    onSuccess: (res) => {
      queryClient.setQueryData(assistantQuery.queryKey, res);
      showSuccessNotification(t('common.saved'));
    },
    onError: handleApiError
  });

  if (!form) return <Loading />;
  const set = <K extends keyof AssistantConfig>(k: K, v: AssistantConfig[K]) =>
    setForm({ ...form, [k]: v });
  const payload = {
    name: form.name,
    language: form.language,
    provider: form.provider,
    model: form.model,
    autoReply: form.autoReply,
    confidenceThreshold: form.confidenceThreshold,
    systemPrompt: form.systemPrompt,
    handoffMessage: form.handoffMessage
  };

  return (
    <Page
      title={t('assistant.title')}
      description={t('assistant.description')}
      actions={
        <Button
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(payload)}
        >
          {mutation.isPending && <Spinner />} {t('common.save')}
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('assistant.identity')}</CardTitle>
          </CardHeader>
          <FormField id="name" label={t('assistant.name')}>
            <Input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
            />
          </FormField>
          <FormField id="language" label={t('assistant.language')}>
            <NativeSelect
              value={form.language}
              onChange={(e) => set('language', e.target.value)}
            >
              {LANGUAGES.map((l) => (
                <option key={l} value={l}>
                  {l === 'auto' ? t('assistant.languageAuto') : l.toUpperCase()}
                </option>
              ))}
            </NativeSelect>
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="provider" label={t('assistant.provider')}>
              <NativeSelect
                value={form.provider}
                onChange={(e) => {
                  const provider = e.target
                    .value as AssistantConfig['provider'];
                  setForm({ ...form, provider, model: MODELS[provider][0] });
                }}
              >
                <option value="anthropic">Anthropic</option>
                <option value="openai">OpenAI</option>
              </NativeSelect>
            </FormField>
            <FormField id="model" label={t('assistant.model')}>
              <NativeSelect
                value={form.model}
                onChange={(e) => set('model', e.target.value)}
              >
                {[...new Set([form.model, ...MODELS[form.provider]])].map(
                  (m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  )
                )}
              </NativeSelect>
            </FormField>
          </div>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('assistant.autonomy')}</CardTitle>
          </CardHeader>
          <label className="flex items-start justify-between gap-4">
            <span>
              <span className="block text-sm font-medium">
                {t('assistant.autoReply')}
              </span>
              <span className="block text-xs text-muted-foreground">
                {t('assistant.autoReplyHint')}
              </span>
            </span>
            <Switch
              checked={form.autoReply}
              onCheckedChange={(v) => set('autoReply', v)}
            />
          </label>
          <div className="space-y-2">
            <label htmlFor="threshold" className="text-sm font-medium">
              {t('assistant.threshold', {
                value: formatPercent(form.confidenceThreshold)
              })}
            </label>
            <input
              id="threshold"
              type="range"
              min={0.5}
              max={0.95}
              step={0.05}
              value={form.confidenceThreshold}
              onChange={(e) =>
                set('confidenceThreshold', Number(e.target.value))
              }
              className="w-full accent-[var(--primary)]"
            />
            <p className="text-xs text-muted-foreground">
              {t('assistant.thresholdHint')}
            </p>
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>{t('assistant.instructions')}</CardTitle>
              <CardDescription>
                {t('assistant.systemPromptHint')}
              </CardDescription>
            </div>
          </CardHeader>
          <FormField id="systemPrompt" label={t('assistant.systemPrompt')}>
            <Textarea
              rows={7}
              value={form.systemPrompt}
              onChange={(e) => set('systemPrompt', e.target.value)}
            />
          </FormField>
          <FormField
            id="handoffMessage"
            label={t('assistant.handoff')}
            hint={t('assistant.handoffHint')}
          >
            <Textarea
              rows={2}
              value={form.handoffMessage}
              onChange={(e) => set('handoffMessage', e.target.value)}
            />
          </FormField>
        </Card>
      </div>
    </Page>
  );
}
