/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useState, type KeyboardEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SendHorizontal, Sparkles, Wand2, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button, Spinner, Textarea } from '@shared/components/ui';
import { handleApiError } from '@shared/helpers/error-message.helper';
import { formatPercent } from '@shared/helpers/format.helper';
import { usePermission } from '@shared/hooks/use-permission';
import { cn } from '@lib/utils';
import { inboxApi, inboxKeys, type CopilotAction } from '../api/inbox.api';
import { useCopilotSuggestions } from '../hooks/use-inbox-realtime';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

const REWRITE_ACTIONS: CopilotAction[] = ['rephrase', 'fix', 'formal'];

export function Composer({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const canCopilot = usePermission('copilot:use');
  const [mode, setMode] = useState<'reply' | 'note'>('reply');
  const [text, setText] = useState('');
  const suggestion = useCopilotSuggestions(
    (s) => s.byConversation[conversationId]
  );
  const clearSuggestion = useCopilotSuggestions((s) => s.clear);

  const send = useMutation({
    mutationFn: () =>
      inboxApi.send(conversationId, {
        body: text.trim(),
        isInternalNote: mode === 'note'
      }),
    onSuccess: () => {
      setText('');
      clearSuggestion(conversationId);
      queryClient.invalidateQueries({
        queryKey: inboxKeys.messages(conversationId)
      });
      queryClient.invalidateQueries({ queryKey: ['conversations', 'list'] });
    },
    onError: handleApiError
  });

  const copilot = useMutation({
    mutationFn: (action: CopilotAction) =>
      inboxApi.copilot(conversationId, { action, text: text || undefined }),
    onSuccess: (res) => {
      if (res.action === 'summarize') {
        queryClient.invalidateQueries({
          queryKey: inboxKeys.detail(conversationId)
        });
        return;
      }
      setText(res.result);
    },
    onError: handleApiError
  });

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && text.trim())
      send.mutate();
  };

  return (
    <div className="border-t bg-card p-3 sm:p-4">
      {suggestion && (
        <div className="mb-3 flex items-start gap-3 rounded-xl border border-primary/25 bg-accent/60 p-3 text-sm">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-accent-foreground">
              {t('inbox.copilotSuggestion')} ·{' '}
              {formatPercent(suggestion.confidence)}
            </p>
            <p className="mt-1 line-clamp-3">{suggestion.draft}</p>
          </div>
          <Button size="xs" onClick={() => setText(suggestion.draft)}>
            {t('inbox.useSuggestion')}
          </Button>
          <button
            className="text-muted-foreground hover:text-foreground"
            onClick={() => clearSuggestion(conversationId)}
            aria-label={t('common.cancel')}
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      <div
        className={cn(
          'rounded-xl border bg-background focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/15',
          mode === 'note' && 'border-warning/40 bg-warning/5'
        )}
      >
        <div className="flex items-center gap-1 border-b px-2 pt-1.5">
          {(['reply', 'note'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={cn(
                '-mb-px border-b-2 border-transparent px-2.5 pb-1.5 text-xs font-semibold text-muted-foreground',
                m === mode && 'border-primary text-foreground'
              )}
            >
              {t(m === 'reply' ? 'inbox.reply' : 'inbox.note')}
            </button>
          ))}
        </div>
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder={t(
            mode === 'reply'
              ? 'inbox.replyPlaceholder'
              : 'inbox.notePlaceholder'
          )}
          className="min-h-20 resize-none border-0 bg-transparent focus-visible:ring-0"
        />
        <div className="flex flex-wrap items-center gap-1.5 px-2 pb-2">
          {canCopilot && (
            <>
              <Button
                size="xs"
                variant="secondary"
                disabled={copilot.isPending}
                onClick={() => copilot.mutate('suggest')}
              >
                <Sparkles /> {t('inbox.actions.suggest')}
              </Button>
              {REWRITE_ACTIONS.map((a) => (
                <Button
                  key={a}
                  size="xs"
                  variant="ghost"
                  disabled={!text.trim() || copilot.isPending}
                  onClick={() => copilot.mutate(a)}
                >
                  <Wand2 /> {t(`inbox.actions.${a}`)}
                </Button>
              ))}
              <Button
                size="xs"
                variant="ghost"
                disabled={copilot.isPending}
                onClick={() => copilot.mutate('summarize')}
              >
                {t('inbox.actions.summarize')}
              </Button>
              {copilot.isPending && (
                <Spinner className="size-3.5 text-primary" />
              )}
            </>
          )}
          <Button
            size="sm"
            className="ml-auto"
            disabled={!text.trim() || send.isPending}
            onClick={() => send.mutate()}
          >
            {send.isPending ? <Spinner /> : <SendHorizontal />}{' '}
            {t('inbox.send')}
          </Button>
        </div>
      </div>
    </div>
  );
}
