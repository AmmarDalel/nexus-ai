/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { Link, getRouteApi } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  KeyRound,
  PauseCircle,
  PlayCircle,
  Power
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { PLANS, PLAN_META, type Plan } from '@nexus/shared';
import {
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
  NativeSelect,
  Spinner,
  StatCard,
  Switch,
  Textarea
} from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import Loading from '@shared/components/loading';
import { TenantStatusBadge } from '@shared/components/status-badge';
import { handleApiError } from '@shared/helpers/error-message.helper';
import {
  formatDate,
  formatMicros,
  formatNumber
} from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import {
  platformApi,
  workspaceQuery,
  type PlatformWorkspaceDetail
} from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const route = getRouteApi('/_private/workspaces/$workspaceId');

export function WorkspaceDetail() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { workspaceId } = route.useParams();
  const { data: ws } = useQuery(workspaceQuery(workspaceId));
  const [reason, setReason] = useState('');
  const [notifyOwner, setNotifyOwner] = useState(true);
  const [confirmSlug, setConfirmSlug] = useState('');
  const [access, setAccess] = useState({
    ticketRef: '',
    justification: '',
    durationMinutes: 60
  });

  const done = (data?: unknown) => {
    if (data && typeof data === 'object' && 'id' in data)
      queryClient.setQueryData(
        workspaceQuery(workspaceId).queryKey,
        data as PlatformWorkspaceDetail
      );
    queryClient.invalidateQueries({ queryKey: ['platform'] });
    setReason('');
    setConfirmSlug('');
    showSuccessNotification(t('workspace.done'));
  };
  const opts = { onSuccess: done, onError: handleApiError };
  const changePlan = useMutation({
    mutationFn: (plan: Plan) => platformApi.changePlan(workspaceId, plan),
    ...opts
  });
  const suspend = useMutation({
    mutationFn: () => platformApi.suspend(workspaceId, { reason, notifyOwner }),
    ...opts
  });
  const reactivate = useMutation({
    mutationFn: () => platformApi.reactivate(workspaceId),
    ...opts
  });
  const deactivate = useMutation({
    mutationFn: () =>
      platformApi.deactivate(workspaceId, { reason, confirmSlug }),
    ...opts
  });
  const grant = useMutation({
    mutationFn: () => platformApi.exceptionalAccess(workspaceId, access),
    ...opts
  });

  if (!ws) return <Loading />;
  const suspended = ws.status === 'SUSPENDED';
  const deactivated = ws.status === 'DEACTIVATED';

  return (
    <Page
      title={ws.name}
      description={`${ws.slug} · ${ws.owner?.email ?? '—'} · ${formatDate(ws.createdAt)}`}
      actions={
        <>
          <TenantStatusBadge status={ws.status} />
          <Button asChild variant="ghost" size="sm">
            <Link to="/workspaces">
              <ArrowLeft /> {t('workspace.back')}
            </Link>
          </Button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={t('workspaces.members')}
          value={formatNumber(ws.members)}
        />
        <StatCard
          label={t('workspace.channels')}
          value={formatNumber(ws.channels)}
        />
        <StatCard
          label={t('workspace.conversations')}
          value={formatNumber(ws.conversations30d)}
        />
        <StatCard
          label={t('workspace.aiCost')}
          value={formatMicros(ws.aiCostMicros30d)}
        />
      </div>

      {ws.suspendReason && (
        <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm">
          <strong>{t('workspace.suspendReason')} :</strong> {ws.suspendReason}
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t('workspace.changePlan')}</CardTitle>
          </CardHeader>
          <div className="flex gap-2">
            <NativeSelect
              className="flex-1"
              value={ws.plan}
              disabled={deactivated || changePlan.isPending}
              onChange={(e) => changePlan.mutate(e.target.value as Plan)}
            >
              {PLANS.map((p) => (
                <option key={p} value={p}>
                  {PLAN_META[p].label} · {PLAN_META[p].seats} sièges
                </option>
              ))}
            </NativeSelect>
            {changePlan.isPending && <Spinner className="self-center" />}
          </div>
        </Card>

        <Card>
          <CardHeader>
            <div>
              <CardTitle>{t('workspace.access')}</CardTitle>
              <CardDescription>{t('workspace.accessHint')}</CardDescription>
            </div>
          </CardHeader>
          <div className="grid gap-3 sm:grid-cols-[1fr_140px]">
            <FormField id="ticket" label={t('workspace.ticket')}>
              <Input
                placeholder="SUP-4821"
                value={access.ticketRef}
                onChange={(e) =>
                  setAccess({ ...access, ticketRef: e.target.value })
                }
              />
            </FormField>
            <FormField id="duration" label={t('workspace.duration')}>
              <Input
                type="number"
                min={15}
                max={480}
                value={access.durationMinutes}
                onChange={(e) =>
                  setAccess({
                    ...access,
                    durationMinutes: Number(e.target.value)
                  })
                }
              />
            </FormField>
          </div>
          <FormField id="justification" label={t('workspace.justification')}>
            <Textarea
              rows={2}
              value={access.justification}
              onChange={(e) =>
                setAccess({ ...access, justification: e.target.value })
              }
            />
          </FormField>
          <Button
            variant="outline"
            disabled={
              grant.isPending ||
              deactivated ||
              !access.ticketRef ||
              access.justification.length < 10
            }
            onClick={() => grant.mutate()}
          >
            {grant.isPending ? <Spinner /> : <KeyRound />}{' '}
            {t('workspace.grant')}
          </Button>
        </Card>
      </div>

      {!deactivated && (
        <Card className="border-destructive/30">
          <CardHeader>
            <CardTitle className="text-destructive">
              {t('workspace.danger')}
            </CardTitle>
          </CardHeader>
          <FormField id="reason" label={t('workspace.reason')}>
            <Textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </FormField>
          <div className="flex flex-wrap items-center gap-3">
            {suspended ? (
              <Button
                variant="outline"
                disabled={reactivate.isPending}
                onClick={() => reactivate.mutate()}
              >
                <PlayCircle /> {t('workspace.reactivate')}
              </Button>
            ) : (
              <>
                <Button
                  variant="destructive"
                  disabled={suspend.isPending || reason.length < 5}
                  onClick={() => suspend.mutate()}
                >
                  <PauseCircle /> {t('workspace.suspend')}
                </Button>
                <label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={notifyOwner}
                    onCheckedChange={setNotifyOwner}
                  />{' '}
                  {t('workspace.notifyOwner')}
                </label>
              </>
            )}
          </div>
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm text-muted-foreground">
              {t('workspace.deactivateHint', { slug: ws.slug })}
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                className="sm:max-w-xs"
                value={confirmSlug}
                onChange={(e) => setConfirmSlug(e.target.value)}
                aria-label={t('workspaces.slug')}
              />
              <Button
                variant="destructive"
                disabled={
                  deactivate.isPending ||
                  confirmSlug !== ws.slug ||
                  reason.length < 5
                }
                onClick={() => deactivate.mutate()}
              >
                <Power /> {t('workspace.deactivate')}
              </Button>
            </div>
          </div>
        </Card>
      )}
    </Page>
  );
}
