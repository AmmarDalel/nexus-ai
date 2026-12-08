/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ScrollText, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Badge,
  Card,
  EmptyState,
  Input,
  Pagination,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@shared/components/ui';
import { Page } from '@shared/components/layouts/parts/page';
import { formatDateTime } from '@shared/helpers/format.helper';
import { useDebounce } from '@shared/hooks/use-debounce';
import { auditQuery } from '../api/platform.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function Audit() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [action, setAction] = useState('');
  const debounced = useDebounce(action);
  const { data, isPending } = useQuery(auditQuery({ page, action: debounced }));

  return (
    <Page
      title={t('audit.title')}
      description={t('audit.description')}
      actions={
        <div className="relative w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 pl-9"
            placeholder={t('audit.filter')}
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          />
        </div>
      }
    >
      <Card className="gap-0 p-2">
        {isPending ? (
          <Skeleton className="m-3 h-64" />
        ) : !data?.nodes.length ? (
          <EmptyState
            className="m-2"
            icon={<ScrollText />}
            title={t('audit.empty')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('audit.date')}</TableHead>
                <TableHead>{t('audit.action')}</TableHead>
                <TableHead>{t('audit.actor')}</TableHead>
                <TableHead>{t('audit.target')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.nodes.map((log) => (
                <TableRow key={log.id}>
                  <TableCell className="whitespace-nowrap text-muted-foreground tabular-nums">
                    {formatDateTime(log.createdAt)}
                  </TableCell>
                  <TableCell>
                    <code className="rounded bg-muted px-1.5 py-0.5 text-xs">
                      {log.action}
                    </code>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        log.actorType === 'PLATFORM_ADMIN' ? 'info' : 'muted'
                      }
                    >
                      {log.actorType}
                    </Badge>
                  </TableCell>
                  <TableCell className="max-w-64 truncate text-muted-foreground">
                    {log.target ?? log.tenantId ?? '—'}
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
