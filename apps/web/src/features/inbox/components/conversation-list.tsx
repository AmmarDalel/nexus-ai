/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { useQuery } from '@tanstack/react-query';
import { Bot, Inbox as InboxIcon, Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { ConversationStatus } from '@nexus/shared';
import {
  Avatar,
  AvatarFallback,
  Badge,
  EmptyState,
  Input,
  Skeleton,
  initials
} from '@shared/components/ui';
import { ChannelBadge } from '@shared/components/channel-badge';
import { formatRelative } from '@shared/helpers/format.helper';
import { useDebounce } from '@shared/hooks/use-debounce';
import { cn } from '@lib/utils';
import { conversationsQuery } from '../api/inbox.api';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const TABS: Array<ConversationStatus | 'ALL'> = [
  'OPEN',
  'PENDING',
  'RESOLVED',
  'ALL'
];

export function ConversationList({ activeId }: { activeId?: string }) {
  const { t } = useTranslation();
  const [status, setStatus] = useState<ConversationStatus | 'ALL'>('OPEN');
  const [search, setSearch] = useState('');
  const debounced = useDebounce(search);
  const { data, isPending } = useQuery(
    conversationsQuery({
      status: status === 'ALL' ? undefined : status,
      search: debounced
    })
  );

  return (
    <section
      className="flex w-full flex-col border-r bg-card md:w-[340px] md:shrink-0"
      aria-label={t('inbox.title')}
    >
      <div className="space-y-3 border-b p-4">
        <h1 className="text-lg font-semibold tracking-tight">
          {t('inbox.title')}
        </h1>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-9 pl-9"
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1" role="tablist">
          {TABS.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={s === status}
              onClick={() => setStatus(s)}
              className={cn(
                'h-7 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground',
                s === status && 'bg-accent text-accent-foreground'
              )}
            >
              {t(`inbox.status.${s}`)}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isPending ? (
          <div className="space-y-2 p-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : !data?.nodes.length ? (
          <EmptyState
            className="m-4 border-0"
            icon={<InboxIcon />}
            title={t('inbox.empty')}
            description={t('inbox.emptyDescription')}
          />
        ) : (
          <ul className="divide-y">
            {data.nodes.map((c) => (
              <li key={c.id}>
                <Link
                  to="/inbox/$conversationId"
                  params={{ conversationId: c.id }}
                  className={cn(
                    'flex gap-3 px-4 py-3 transition-colors hover:bg-muted/60',
                    c.id === activeId && 'bg-accent/60 hover:bg-accent/60'
                  )}
                >
                  <Avatar className="size-9">
                    <AvatarFallback>{initials(c.contact.name)}</AvatarFallback>
                  </Avatar>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                      <span className="truncate text-sm font-semibold">
                        {c.contact.name}
                      </span>
                      <span className="shrink-0 text-[11px] text-muted-foreground">
                        {formatRelative(c.lastMessageAt)}
                      </span>
                    </span>
                    <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">
                      {c.lastMessagePreview ?? '—'}
                    </span>
                    <span className="mt-1.5 flex items-center gap-2">
                      <ChannelBadge channel={c.channel} />
                      {c.aiMode === 'AUTO' && (
                        <Badge variant="info" className="h-5">
                          <Bot className="size-3" /> {t('inbox.ai')}
                        </Badge>
                      )}
                      {(c.priority === 'HIGH' || c.priority === 'URGENT') && (
                        <Badge
                          variant={
                            c.priority === 'URGENT' ? 'destructive' : 'warning'
                          }
                          className="h-5"
                        >
                          {t(`inbox.priorityLabels.${c.priority}`)}
                        </Badge>
                      )}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
