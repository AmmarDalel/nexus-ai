/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Plus,
  Trash2,
  Workflow as WorkflowIcon
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  EmptyState,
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
  ACTION_TYPES,
  CONDITION_FIELDS,
  TRIGGERS,
  automationsApi,
  workflowsQuery,
  type Workflow
} from '../api/automations.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

type Draft = {
  name: string;
  trigger: Workflow['trigger'];
  field: Workflow['conditions'][number]['field'];
  fieldValue: string;
  action: Workflow['actions'][number]['type'];
  actionValue: string;
};

const EMPTY: Draft = {
  name: '',
  trigger: 'message.received',
  field: 'text_contains',
  fieldValue: '',
  action: 'set_priority',
  actionValue: 'HIGH'
};

export function Automations() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isPending } = useQuery(workflowsQuery);
  const [draft, setDraft] = useState<Draft | null>(null);
  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: workflowsQuery.queryKey });

  const create = useMutation({
    mutationFn: automationsApi.create,
    onSuccess: () => {
      setDraft(null);
      invalidate();
      showSuccessNotification(t('automations.created'));
    },
    onError: handleApiError
  });
  const toggle = useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      automationsApi.update(id, { enabled }),
    onSuccess: invalidate,
    onError: handleApiError
  });
  const remove = useMutation({
    mutationFn: automationsApi.remove,
    onSuccess: invalidate,
    onError: handleApiError
  });

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    if (!draft || draft.name.trim().length < 2) return;
    create.mutate({
      name: draft.name,
      trigger: draft.trigger,
      conditions: draft.fieldValue
        ? [{ field: draft.field, value: draft.fieldValue }]
        : [],
      actions: [{ type: draft.action, value: draft.actionValue }],
      enabled: true
    });
  };

  return (
    <Page
      title={t('automations.title')}
      description={t('automations.description')}
      actions={
        !draft && (
          <Button onClick={() => setDraft(EMPTY)}>
            <Plus /> {t('automations.new')}
          </Button>
        )
      }
    >
      {draft && (
        <Card>
          <CardHeader>
            <CardTitle>{t('automations.new')}</CardTitle>
          </CardHeader>
          <form onSubmit={onCreate} className="space-y-4">
            <FormField id="wf-name" label={t('common.name')}>
              <Input
                autoFocus
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </FormField>
            <div className="grid gap-4 md:grid-cols-3">
              <FormField id="wf-trigger" label={t('automations.when')}>
                <NativeSelect
                  value={draft.trigger}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      trigger: e.target.value as Draft['trigger']
                    })
                  }
                >
                  {TRIGGERS.map((x) => (
                    <option key={x} value={x}>
                      {t(`automations.triggers.${x}`)}
                    </option>
                  ))}
                </NativeSelect>
              </FormField>
              <div className="space-y-2">
                <FormField id="wf-field" label={t('automations.if')}>
                  <NativeSelect
                    value={draft.field}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        field: e.target.value as Draft['field']
                      })
                    }
                  >
                    {CONDITION_FIELDS.map((x) => (
                      <option key={x} value={x}>
                        {t(`automations.fields.${x}`)}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <Input
                  aria-label={t('automations.value')}
                  placeholder={t('automations.value')}
                  value={draft.fieldValue}
                  onChange={(e) =>
                    setDraft({ ...draft, fieldValue: e.target.value })
                  }
                />
              </div>
              <div className="space-y-2">
                <FormField id="wf-action" label={t('automations.then')}>
                  <NativeSelect
                    value={draft.action}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        action: e.target.value as Draft['action']
                      })
                    }
                  >
                    {ACTION_TYPES.map((x) => (
                      <option key={x} value={x}>
                        {t(`automations.actionTypes.${x}`)}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <Input
                  aria-label={t('automations.value')}
                  placeholder={t('automations.value')}
                  value={draft.actionValue}
                  onChange={(e) =>
                    setDraft({ ...draft, actionValue: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDraft(null)}
              >
                {t('common.cancel')}
              </Button>
              <Button type="submit" disabled={create.isPending}>
                {create.isPending && <Spinner />} {t('common.create')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isPending ? (
        <Skeleton className="h-40 w-full" />
      ) : !data?.length ? (
        !draft && (
          <EmptyState
            icon={<WorkflowIcon />}
            title={t('automations.empty')}
            description={t('automations.emptyDescription')}
          />
        )
      ) : (
        <ul className="grid gap-3 md:grid-cols-2">
          {data.map((wf) => (
            <li key={wf.id}>
              <Card className="gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{wf.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {t(`automations.triggers.${wf.trigger}`)}
                    </p>
                  </div>
                  <Switch
                    checked={wf.enabled}
                    onCheckedChange={(enabled) =>
                      toggle.mutate({ id: wf.id, enabled })
                    }
                    aria-label={
                      wf.enabled ? t('common.enabled') : t('common.disabled')
                    }
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2 rounded-xl bg-muted/60 p-3 text-[13px]">
                  {wf.conditions.map((c, i) => (
                    <span key={i}>
                      {t(`automations.fields.${c.field}`)}{' '}
                      <strong>« {c.value} »</strong>
                    </span>
                  ))}
                  <ArrowRight className="size-3.5 text-muted-foreground" />
                  {wf.actions.map((a, i) => (
                    <span key={i}>
                      {t(`automations.actionTypes.${a.type}`)}{' '}
                      <strong>{a.value}</strong>
                    </span>
                  ))}
                </div>
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      confirm(t('common.confirmDelete')) && remove.mutate(wf.id)
                    }
                  >
                    <Trash2 /> {t('common.delete')}
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
