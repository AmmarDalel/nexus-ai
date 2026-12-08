/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { Lock, Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { formatPercent, formatTime } from '@shared/helpers/format.helper';
import { cn } from '@lib/utils';
import type { InboxMessage } from '../api/inbox.api';

/* -------------------------------------------------------------------------- */
/*                                 Component                                  */
/* -------------------------------------------------------------------------- */

export function MessageBubble({ message }: { message: InboxMessage }) {
  const { t } = useTranslation();
  const fromCustomer = message.senderType === 'CONTACT';
  const fromAi = message.senderType === 'AI';
  const note = message.isInternalNote;

  return (
    <div className={cn('flex', fromCustomer ? 'justify-start' : 'justify-end')}>
      <div className="max-w-[75%] space-y-1">
        <div
          className={cn(
            'rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
            fromCustomer && 'rounded-bl-md bg-muted',
            !fromCustomer &&
              !fromAi &&
              !note &&
              'rounded-br-md bg-primary text-primary-foreground',
            fromAi &&
              'rounded-br-md border border-primary/20 bg-accent text-accent-foreground',
            note && 'rounded-br-md border border-warning/30 bg-warning/10'
          )}
        >
          {message.body}
        </div>
        <p
          className={cn(
            'flex items-center gap-1.5 px-1 text-[11px] text-muted-foreground',
            !fromCustomer && 'justify-end'
          )}
        >
          {note && <Lock className="size-3" />}
          {fromAi && <Sparkles className="size-3 text-primary" />}
          {message.senderName ?? (fromAi ? t('inbox.ai') : '')}
          {fromAi && message.aiConfidence != null && (
            <>
              {' '}
              ·{' '}
              {t('inbox.confidence', {
                value: formatPercent(message.aiConfidence)
              })}
            </>
          )}
          <span>· {formatTime(message.createdAt)}</span>
        </p>
      </div>
    </div>
  );
}
