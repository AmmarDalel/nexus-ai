/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { MessagesSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { EmptyState } from '@shared/components/ui';
import { Head } from '@shared/components/seo';
import { cn } from '@lib/utils';
import { ConversationList } from '../components/conversation-list';
import { ConversationThread } from '../components/conversation-thread';

/* -------------------------------------------------------------------------- */
/*                                    Page                                    */
/* -------------------------------------------------------------------------- */

/** Inbox omnicanal : liste, fil de discussion et détails côte à côte. */
export function Inbox({ conversationId }: { conversationId?: string }) {
  const { t } = useTranslation();
  return (
    <div className="flex h-[calc(100vh-4rem)] overflow-hidden">
      <Head title={t('inbox.title')} />
      {/* Sur mobile, la liste laisse la place au fil quand une conversation est ouverte. */}
      <div
        className={cn(
          'flex w-full md:w-auto',
          conversationId && 'hidden md:flex'
        )}
      >
        <ConversationList activeId={conversationId} />
      </div>
      {conversationId ? (
        <ConversationThread
          key={conversationId}
          conversationId={conversationId}
        />
      ) : (
        <div className="hidden flex-1 place-items-center md:grid">
          <EmptyState
            className="border-0"
            icon={<MessagesSquare />}
            title={t('inbox.select')}
            description={t('inbox.selectDescription')}
          />
        </div>
      )}
    </div>
  );
}

export function InboxIndex() {
  return <Inbox />;
}
