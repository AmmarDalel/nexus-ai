import { getRouteApi } from '@tanstack/react-router';
import { Inbox } from './inbox';

const route = getRouteApi('/_private/inbox/$conversationId');

export function InboxConversation() {
  const { conversationId } = route.useParams();
  return <Inbox conversationId={conversationId} />;
}
