/* -------------------------------------------------------------------------- */
/*                           Événements de domaine                            */
/* -------------------------------------------------------------------------- */

import type { Channel } from 'src/utils/enums';

// Les modules communiquent par événements, jamais par imports croisés de services.
export const DOMAIN_EVENTS = {
  MESSAGE_RECEIVED: 'message.received',
  MESSAGE_SENT: 'message.sent',
  CONVERSATION_CREATED: 'conversation.created',
  CONVERSATION_ASSIGNED: 'conversation.assigned',
  CONVERSATION_RESOLVED: 'conversation.resolved',
  CONVERSATION_HANDOFF: 'conversation.handoff',
} as const;

export interface MessageReceivedEvent {
  tenantId: string;
  conversationId: string;
  messageId: string;
  channel: Channel;
  isNewConversation: boolean;
}

export interface ConversationAssignedEvent {
  tenantId: string;
  conversationId: string;
  membershipId: string | null;
  assignedById: string | null;
}

export interface ConversationHandoffEvent {
  tenantId: string;
  conversationId: string;
  reason: string;
}

export interface ConversationResolvedEvent {
  tenantId: string;
  conversationId: string;
}
