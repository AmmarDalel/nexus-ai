/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCheck, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  AI_MODES,
  PRIORITIES,
  type AiMode,
  type Priority
} from '@nexus/shared';
import {
  Avatar,
  AvatarFallback,
  Badge,
  Button,
  Card,
  NativeSelect,
  Skeleton,
  initials
} from '@shared/components/ui';
import { ChannelBadge } from '@shared/components/channel-badge';
import { Head } from '@shared/components/seo';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { usePermission } from '@shared/hooks/use-permission';
import { useSession } from '@shared/hooks/use-session';
import {
  conversationQuery,
  inboxApi,
  inboxKeys,
  messagesQuery
} from '../api/inbox.api';
import { Composer } from './composer';
import { MessageBubble } from './message-bubble';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

export function ConversationThread({
  conversationId
}: {
  conversationId: string;
}) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const session = useSession();
  const canAssign = usePermission('conversations:assign');
  const conversation = useQuery(conversationQuery(conversationId));
  const messages = useQuery(messagesQuery(conversationId));
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' });
  }, [messages.data?.length]);

  const update = useMutation({
    mutationFn: (body: Parameters<typeof inboxApi.update>[1]) =>
      inboxApi.update(conversationId, body),
    onSuccess: (data) => {
      queryClient.setQueryData(inboxKeys.detail(conversationId), data);
      queryClient.invalidateQueries({ queryKey: ['conversations', 'list'] });
    },
    onError: handleApiError
  });

  if (conversation.isPending) {
    return (
      <div className="flex-1 space-y-4 p-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-24 w-2/3" />
        <Skeleton className="ml-auto h-16 w-1/2" />
      </div>
    );
  }
  if (!conversation.data) return null;
  const c = conversation.data;
  const resolved = c.status === 'RESOLVED';

  return (
    <div className="flex min-w-0 flex-1">
      <Head title={c.contact.name} />
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b bg-card px-4 sm:px-6">
          <Avatar className="size-9">
            <AvatarFallback>{initials(c.contact.name)}</AvatarFallback>
          </Avatar>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{c.contact.name}</p>
            <ChannelBadge channel={c.channel} />
          </div>
          <Badge
            variant={
              resolved
                ? 'success'
                : c.status === 'PENDING'
                  ? 'warning'
                  : 'default'
            }
          >
            {t(`inbox.status.${c.status}`)}
          </Badge>
          <Button
            size="sm"
            variant={resolved ? 'outline' : 'default'}
            disabled={update.isPending}
            onClick={() =>
              update.mutate({ status: resolved ? 'OPEN' : 'RESOLVED' })
            }
          >
            {resolved ? <RotateCcw /> : <CheckCheck />}{' '}
            {t(resolved ? 'inbox.reopen' : 'inbox.resolve')}
          </Button>
        </header>

        <div
          className="flex-1 space-y-3 overflow-y-auto bg-background px-4 py-5 sm:px-6"
          aria-live="polite"
        >
          {messages.data?.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          <div ref={bottom} />
        </div>

        <Composer conversationId={conversationId} />
      </section>

      <aside
        className="hidden w-[300px] shrink-0 space-y-4 overflow-y-auto border-l bg-card p-4 xl:block"
        aria-label={t('inbox.details')}
      >
        <h2 className="text-sm font-semibold">{t('inbox.details')}</h2>
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            {t('inbox.assignee')}
          </p>
          <p className="text-sm font-medium">
            {c.assignee?.name ?? t('inbox.unassigned')}
          </p>
          {canAssign && session && c.assignee?.name !== session.user.name && (
            <Button
              size="xs"
              variant="outline"
              onClick={() => update.mutate({ assigneeId: 'me' })}
            >
              {t('inbox.assignToMe')}
            </Button>
          )}
        </div>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            {t('inbox.priority')}
          </span>
          <NativeSelect
            value={c.priority}
            onChange={(e) =>
              update.mutate({ priority: e.target.value as Priority })
            }
          >
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {t(`inbox.priorityLabels.${p}`)}
              </option>
            ))}
          </NativeSelect>
        </label>
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-muted-foreground">
            {t('inbox.aiMode')}
          </span>
          <NativeSelect
            value={c.aiMode}
            onChange={(e) =>
              update.mutate({ aiMode: e.target.value as AiMode })
            }
          >
            {AI_MODES.map((m) => (
              <option key={m} value={m}>
                {t(`inbox.aiModes.${m}`)}
              </option>
            ))}
          </NativeSelect>
        </label>
        <Card className="gap-2 bg-background p-3.5">
          <p className="text-xs font-semibold">{t('inbox.summary')}</p>
          <p className="text-[13px] leading-relaxed whitespace-pre-wrap text-muted-foreground">
            {c.summary ?? t('inbox.noSummary')}
          </p>
        </Card>
      </aside>
    </div>
  );
}
