/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Contact, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Avatar,
  AvatarFallback,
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
  TableRow,
  initials
} from '@shared/components/ui';
import { ChannelBadge } from '@shared/components/channel-badge';
import { Page } from '@shared/components/layouts/parts/page';
import { formatRelative } from '@shared/helpers/format.helper';
import { useDebounce } from '@shared/hooks/use-debounce';
import { contactsQuery } from '../api/contacts.api';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

export function Contacts() {
  const { t } = useTranslation();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const { data, isPending } = useQuery(
    contactsQuery({ page, search: debounced })
  );

  return (
    <Page
      title={t('contacts.title')}
      description={t('contacts.description')}
      actions={
        <div className="relative w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 pl-9"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      }
    >
      <Card className="gap-0 p-2">
        {isPending ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-11 w-full" />
            ))}
          </div>
        ) : !data?.nodes.length ? (
          <EmptyState
            className="m-2"
            icon={<Contact />}
            title={t('contacts.empty')}
            description={t('contacts.emptyDescription')}
          />
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>{t('common.name')}</TableHead>
                <TableHead>{t('contacts.channels')}</TableHead>
                <TableHead>{t('contacts.tags')}</TableHead>
                <TableHead className="text-right">
                  {t('contacts.conversations')}
                </TableHead>
                <TableHead className="text-right">
                  {t('contacts.updated')}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.nodes.map((c) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <Avatar className="size-8">
                        <AvatarFallback>{initials(c.name)}</AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate font-medium">{c.name}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {c.email ?? c.phone ?? '—'}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-x-3 gap-y-1">
                      {c.identities.map((i) => (
                        <ChannelBadge
                          key={`${i.channel}-${i.externalId}`}
                          channel={i.channel}
                        />
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {c.tags.length ? (
                        c.tags.map((tag) => (
                          <Badge key={tag} variant="muted">
                            {tag}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right tabular-nums">
                    {c.conversations}
                  </TableCell>
                  <TableCell className="text-right text-muted-foreground">
                    {formatRelative(c.updatedAt)}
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
