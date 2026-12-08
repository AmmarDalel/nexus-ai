/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import type { ChannelConnection, Conversation, Message } from 'src/utils/types';
import type { ConversationDetailDto, ConversationItemDto } from './dto/responses/conversation.dto';

/* -------------------------------------------------------------------------- */
/*                                  Mappers                                   */
/* -------------------------------------------------------------------------- */

type Row = Conversation & {
  contact: { id: string; name: string };
  assignments: Array<{ membership: { id: string; user: { name: string } } }>;
  messages?: Message[];
};

export function mapConversationToItemDto(c: Row): ConversationItemDto {
  const a = c.assignments[0];
  return {
    id: c.id,
    channel: c.channel,
    status: c.status,
    priority: c.priority,
    aiMode: c.aiMode,
    subject: c.subject,
    lastMessageAt: c.lastMessageAt.toISOString(),
    lastMessagePreview: c.messages?.[0]?.body?.slice(0, 140) ?? null,
    contact: { id: c.contact.id, name: c.contact.name },
    assignee: a ? { id: a.membership.id, name: a.membership.user.name } : null,
  };
}

export function mapConversationToDetailDto(
  c: Row & { connection: Pick<ChannelConnection, 'displayName'> },
): ConversationDetailDto {
  return {
    ...mapConversationToItemDto(c),
    summary: c.summary,
    channelName: c.connection.displayName,
    firstResponseAt: c.firstResponseAt?.toISOString() ?? null,
    createdAt: c.createdAt.toISOString(),
  };
}
