/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, Globe, Library, Search, Trash2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Button,
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  EmptyState,
  Input,
  Pagination,
  Skeleton,
  Spinner,
  Textarea
} from '@shared/components/ui';
import { FormField } from '@shared/components/form/form-field';
import { Page } from '@shared/components/layouts/parts/page';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatPercent, formatRelative } from '@shared/helpers/format.helper';
import { showSuccessNotification } from '@shared/helpers/show-notification.helper';
import { cn } from '@lib/utils';
import {
  documentsQuery,
  knowledgeApi,
  type DocumentStatus
} from '../api/knowledge.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

const STATUS_VARIANT: Record<
  DocumentStatus,
  'muted' | 'info' | 'success' | 'destructive'
> = {
  PENDING: 'muted',
  PROCESSING: 'info',
  READY: 'success',
  FAILED: 'destructive'
};

export function Knowledge() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, isPending } = useQuery(documentsQuery(page));
  const [sourceType, setSourceType] = useState<'URL' | 'TEXT'>('URL');
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [question, setQuestion] = useState('');

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ['knowledge', 'documents'] });
  const create = useMutation({
    mutationFn: knowledgeApi.create,
    onSuccess: () => {
      setTitle('');
      setValue('');
      invalidate();
      showSuccessNotification(t('knowledge.added'));
    },
    onError: handleApiError
  });
  const remove = useMutation({
    mutationFn: knowledgeApi.remove,
    onSuccess: invalidate,
    onError: handleApiError
  });
  const search = useMutation({
    mutationFn: knowledgeApi.search,
    onError: handleApiError
  });

  const onAdd = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !value.trim()) return;
    create.mutate(
      sourceType === 'URL'
        ? { sourceType, title, url: value }
        : { sourceType, title, content: value }
    );
  };

  return (
    <Page title={t('knowledge.title')} description={t('knowledge.description')}>
      <div className="grid items-start gap-4 lg:grid-cols-[1.6fr_1fr]">
        <Card className="gap-0 p-2">
          {isPending ? (
            <div className="space-y-2 p-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : !data?.nodes.length ? (
            <EmptyState
              className="m-2"
              icon={<Library />}
              title={t('knowledge.empty')}
              description={t('knowledge.emptyDescription')}
            />
          ) : (
            <ul className="divide-y">
              {data.nodes.map((d) => (
                <li key={d.id} className="flex items-center gap-3 px-3 py-3">
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground">
                    {d.sourceType === 'URL' ? (
                      <Globe className="size-4" />
                    ) : (
                      <FileText className="size-4" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{d.title}</p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={d.error ?? undefined}
                    >
                      {d.error ??
                        d.sourceUrl ??
                        t('knowledge.chunks', { count: d.chunkCount })}{' '}
                      · {formatRelative(d.createdAt)}
                    </p>
                  </div>
                  <Badge variant={STATUS_VARIANT[d.status]}>
                    {t(`knowledge.status.${d.status}`)}
                  </Badge>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={t('common.delete')}
                    onClick={() =>
                      confirm(t('common.confirmDelete')) && remove.mutate(d.id)
                    }
                  >
                    <Trash2 />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          {data && (
            <div className="px-3 pb-2">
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
            </div>
          )}
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>{t('knowledge.add')}</CardTitle>
            </CardHeader>
            <form onSubmit={onAdd} className="space-y-4">
              <div
                className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1"
                role="tablist"
              >
                {(['URL', 'TEXT'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="tab"
                    aria-selected={s === sourceType}
                    onClick={() => setSourceType(s)}
                    className={cn(
                      'h-8 rounded-lg text-xs font-semibold text-muted-foreground',
                      s === sourceType && 'bg-card text-foreground shadow-sm'
                    )}
                  >
                    {t(
                      s === 'URL' ? 'knowledge.fromUrl' : 'knowledge.fromText'
                    )}
                  </button>
                ))}
              </div>
              <FormField id="doc-title" label={t('knowledge.docTitle')}>
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </FormField>
              {sourceType === 'URL' ? (
                <FormField id="doc-url" label={t('knowledge.url')}>
                  <Input
                    type="url"
                    placeholder="https://"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </FormField>
              ) : (
                <FormField id="doc-content" label={t('knowledge.content')}>
                  <Textarea
                    rows={6}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                  />
                </FormField>
              )}
              <Button
                type="submit"
                className="w-full"
                disabled={create.isPending || !title.trim() || !value.trim()}
              >
                {create.isPending && <Spinner />} {t('common.create')}
              </Button>
            </form>
          </Card>

          <Card>
            <CardHeader>
              <div>
                <CardTitle>{t('knowledge.test')}</CardTitle>
                <CardDescription>
                  {t('knowledge.testDescription')}
                </CardDescription>
              </div>
            </CardHeader>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (question.trim().length >= 3) search.mutate(question);
              }}
            >
              <Input
                className="h-9"
                placeholder={t('knowledge.testPlaceholder')}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <Button
                type="submit"
                size="icon"
                variant="secondary"
                disabled={search.isPending}
                aria-label={t('common.search')}
              >
                {search.isPending ? <Spinner /> : <Search />}
              </Button>
            </form>
            {search.data && (
              <ul className="space-y-2">
                {search.data.length === 0 && (
                  <li className="text-sm text-muted-foreground">
                    {t('knowledge.noResult')}
                  </li>
                )}
                {search.data.map((r, i) => (
                  <li key={i} className="rounded-xl border p-3 text-[13px]">
                    <p className="flex justify-between gap-2 text-xs font-semibold">
                      <span className="truncate">{r.title}</span>
                      <span className="text-primary tabular-nums">
                        {formatPercent(r.score)}
                      </span>
                    </p>
                    <p className="mt-1 line-clamp-3 text-muted-foreground">
                      {r.content}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </Page>
  );
}
