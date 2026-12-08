/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { PLAN_META } from '@nexus/shared';
import { Badge, Button, Card, Input, Spinner } from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import Loading from '@shared/components/loading';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatCents, formatDate } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useSession } from '@shared/hooks/use-session';
import { useStore } from '@shared/store';
import { settingsApi, workspaceQuery } from '../../api/settings.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

type Form = {
  name: string;
  sector: string;
  website: string;
  supportEmail: string;
  timezone: string;
};

export function WorkspaceSettings() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const session = useSession();
  const updateSession = useStore((s) => s.updateSession);
  const { data } = useQuery(workspaceQuery);
  const [form, setForm] = useState<Form>();

  useEffect(() => {
    if (data) {
      setForm({
        name: data.name,
        sector: data.sector ?? '',
        website: data.website ?? '',
        supportEmail: data.supportEmail ?? '',
        timezone: data.timezone
      });
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: settingsApi.updateWorkspace,
    onSuccess: (ws) => {
      queryClient.setQueryData(workspaceQuery.queryKey, ws);
      // Le nom de l'entreprise est aussi affiché dans la barre latérale.
      if (session)
        updateSession({
          ...session,
          tenant: { ...session.tenant, name: ws.name }
        });
      showSuccessNotification(t('common.saved'));
    },
    onError: handleApiError
  });

  if (!form || !data) return <Loading />;
  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });
  const plan = PLAN_META[data.plan];

  return (
    <Page
      title={t('settings.workspace.title')}
      description={t('settings.workspace.description')}
      actions={
        <Button
          disabled={mutation.isPending}
          onClick={() =>
            mutation.mutate({
              name: form.name,
              sector: form.sector || undefined,
              website: form.website || undefined,
              supportEmail: form.supportEmail || undefined,
              timezone: form.timezone
            })
          }
        >
          {mutation.isPending && <Spinner />} {t('common.save')}
        </Button>
      }
    >
      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField id="ws-name" label={t('settings.workspace.name')}>
              <Input value={form.name} onChange={set('name')} />
            </FormField>
            <FormField id="ws-sector" label={t('settings.workspace.sector')}>
              <Input value={form.sector} onChange={set('sector')} />
            </FormField>
            <FormField id="ws-website" label={t('settings.workspace.website')}>
              <Input
                type="url"
                placeholder="https://"
                value={form.website}
                onChange={set('website')}
              />
            </FormField>
            <FormField
              id="ws-support"
              label={t('settings.workspace.supportEmail')}
            >
              <Input
                type="email"
                value={form.supportEmail}
                onChange={set('supportEmail')}
              />
            </FormField>
            <FormField id="ws-tz" label={t('settings.workspace.timezone')}>
              <Input value={form.timezone} onChange={set('timezone')} />
            </FormField>
          </div>
        </Card>
        <Card className="gap-3">
          <p className="text-sm font-semibold">
            {t('settings.workspace.plan')}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-semibold tracking-tight">
              {plan.label}
            </span>
            {data.status === 'TRIAL' && (
              <Badge variant="info">{t('nav.trial')}</Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {formatCents(plan.priceCents)} / mois · {plan.seats} sièges
            {data.trialEndsAt && <> · {formatDate(data.trialEndsAt)}</>}
          </p>
        </Card>
      </div>
    </Page>
  );
}
