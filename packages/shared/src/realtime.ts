import type { ConversationStatus } from './conversations';

/** Événements Socket.IO du namespace /inbox (une room par tenant). */
export const REALTIME_NAMESPACE = '/inbox';
export const REALTIME_EVENTS = {
  messageCreated: 'message.created',
  conversationUpdated: 'conversation.updated',
  copilotSuggestion: 'copilot.suggestion',
} as const;

export interface MessageCreatedEvent {
  conversationId: string;
  messageId: string;
}
export interface ConversationUpdatedEvent {
  conversationId: string;
  status: ConversationStatus;
  assigneeId: string | null;
}
export interface CopilotSuggestionEvent {
  conversationId: string;
  draft: string;
  confidence: number;
}
