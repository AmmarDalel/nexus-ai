/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { Link } from '@tanstack/react-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Plus, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  PLANS,
  PLAN_META,
  TENANT_STATUSES,
  type Plan,
  type TenantStatus
} from '@nexus/shared';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  NativeSelect,
  Pagination,
  Skeleton,
  Spinner,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import { TenantStatusBadge } from '@shared/components/status-badge';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatDate } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { useDebounce } from '@shared/hooks/use-debounce';
import { platformApi, workspacesQuery } from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

type Draft = {
  name: string;
  slug: string;
  ownerEmail: string;
  plan: Plan;
  trialDays: number;
};

export function Workspaces() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<TenantStatus | ''>('');
  const debounced = useDebounce(search);
  const { data, isPending } = useQuery(
    workspacesQuery({ page, search: debounced, status: status || undefined })
  );
  const [draft, setDraft] = useState<Draft | null>(null);

  const create = useMutation({
    mutationFn: platformApi.createWorkspace,
    onSuccess: () => {
      setDraft(null);
      queryClient.invalidateQueries({ queryKey: ['platform', 'workspaces'] });
      showSuccessNotification(t('workspaces.created'));
    },
    onError: handleApiError
  });

  const onCreate = (e: FormEvent) => {
    e.preventDefault();
    if (draft) create.mutate({ ...draft, sendInvitation: true });
  };

  return (
    <Page
      title={t('workspaces.title')}
      description={t('workspaces.description')}
      actions={
        !draft && (
          <Button
            onClick={() =>
              setDraft({
                name: '',
                slug: '',
                ownerEmail: '',
                plan: 'STARTER',
                trialDays: 14
              })
            }
          >
            <Plus /> {t('workspaces.new')}
          </Button>
        )
      }
    >
      {draft && (
        <Card>
          <CardHeader>
            <CardTitle>{t('workspaces.new')}</CardTitle>
          </CardHeader>
          <form onSubmit={onCreate} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField id="ws-name" label={t('common.name')}>
                <Input
                  autoFocus
                  value={draft.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      name: e.target.value,
                      slug: slugify(e.target.value)
                    })
                  }
                />
              </FormField>
              <FormField id="ws-slug" label={t('workspaces.slug')}>
                <Input
                  value={draft.slug}
                  onChange={(e) =>
                    setDraft({ ...draft, slug: slugify(e.target.value) })
                  }
                />
              </FormField>
              <FormField id="ws-owner" label={t('workspaces.ownerEmail')}>
                <Input
                  type="email"
                  value={draft.ownerEmail}
                  onChange={(e) =>
                    setDraft({ ...draft, ownerEmail: e.target.value })
                  }
                />
              </FormField>
              <div className="grid grid-cols-2 gap-4">
                <FormField id="ws-plan" label={t('workspaces.plan')}>
                  <NativeSelect
                    value={draft.plan}
                    onChange={(e) =>
                      setDraft({ ...draft, plan: e.target.value as Plan })
                    }
                  >
                    {PLANS.map((p) => (
                      <option key={p} value={p}>
                        {PLAN_META[p].label}
                      </option>
                    ))}
                  </NativeSelect>
                </FormField>
                <FormField id="ws-trial" label={t('workspaces.trialDays')}>
                  <Input
                    type="number"
                    min={0}
                    max={90}
                    value={draft.trialDays}
                    onChange={(e) =>
                      setDraft({ ...draft, trialDays: Number(e.target.value) })
                    }
                  />
                </FormField>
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
              <Button
                type="submit"
                disabled={
                  create.isPending ||
                  !draft.name ||
                  !draft.slug ||
                  !draft.ownerEmail
                }
              >
                {create.isPending && <Spinner />} {t('common.create')}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <NativeSelect
          className="sm:w-52"
          aria-label={t('common.status')}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as TenantStatus | '');
            setPage(1);
          }}
        >
          <option value="">{t('common.all')}</option>
          {TENANT_STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`workspaces.statuses.${s}`)}
            </option>
          ))}
        </NativeSelect>
      </div>

      <Card className="gap-0 p-2">
        {isPending ? (
          <Skeleton className="m-3 h-48" />
        ) : !data?.nodes.length ? (
          <EmptyState
            className="m-2"
            icon={<Building2 />}
            title={t('workspaces.empty')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('common.name')}</TableHead>
                <TableHead>{t('workspaces.owner')}</TableHead>
                <TableHead>{t('workspaces.plan')}</TableHead>
                <TableHead>{t('common.status')}</TableHead>
                <TableHead className="text-right">
                  {t('workspaces.members')}
                </TableHead>
                <TableHead className="text-right">
                  {t('common.createdAt')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.nodes.map((w) => (
                <TableRow key={w.id} className="cursor-pointer">
                  <TableCell>
                    <Link
                      to="/workspaces/$workspaceId"
                      params={{ workspaceId: w.id }}
                      className="block"
                    >
                      <span className="block font-medium hover:text-primary">
                        {w.name}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {w.slug}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {w.owner?.email ?? '—'}
                  </TableCell>
                  <TableCell>
                    <Badge variant="muted">{PLAN_META[w.plan].label}</Badge>
                  </TableCell>
                  <TableCell>
                    <TenantStatusBadge status={w.status} />
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {w.members}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatDate(w.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Card>
      {data && (
        <Pagination
          page={data.pageInfo.currentPage}
          totalPages={data.pageInfo.totalPages}
          onChange={setPage}
          labels={{
            previous: t('common.previous'),
            next: t('common.next'),
            page: (p, total) => t('common.pageOf', { page: p, total })
          }}
        />
      )}
    </Page>
  );
}
