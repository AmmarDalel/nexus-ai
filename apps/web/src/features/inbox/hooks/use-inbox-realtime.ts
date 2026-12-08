/* -------------------------------------------------------------------------- */
/*                                Dependencies                                */
/* -------------------------------------------------------------------------- */

import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { create } from 'zustand';
import {
  REALTIME_EVENTS,
  type ConversationUpdatedEvent,
  type CopilotSuggestionEvent,
  type MessageCreatedEvent
} from '@nexus/shared';
import { closeSocket, getSocket } from '@lib/socket';
import { inboxKeys } from '../api/inbox.api';

/* -------------------------------------------------------------------------- */
/*                                   Store                                    */
/* -------------------------------------------------------------------------- */

/** Dernière suggestion du Copilot reçue en temps réel, par conversation. */
export const useCopilotSuggestions = create<{
  byConversation: Record<string, CopilotSuggestionEvent>;
  clear: (conversationId: string) => void;
}>((set) => ({
  byConversation: {},
  clear: (conversationId) =>
    set((s) => {
      const next = { ...s.byConversation };
      delete next[conversationId];
      return { byConversation: next };
    })
}));

/* -------------------------------------------------------------------------- */
/*                                    Hook                                    */
/* -------------------------------------------------------------------------- */

/** Écoute le namespace /inbox et rafraîchit les données concernées. */
export function useInboxRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const socket = getSocket();

    const onMessage = (e: MessageCreatedEvent) => {
      queryClient.invalidateQueries({
        queryKey: inboxKeys.messages(e.conversationId)
      });
      queryClient.invalidateQueries({ queryKey: ['conversations', 'list'] });
    };
    const onConversation = (e: ConversationUpdatedEvent) => {
      queryClient.invalidateQueries({
        queryKey: inboxKeys.detail(e.conversationId)
      });
      queryClient.invalidateQueries({ queryKey: ['conversations', 'list'] });
    };
    const onSuggestion = (e: CopilotSuggestionEvent) =>
      useCopilotSuggestions.setState((s) => ({
        byConversation: { ...s.byConversation, [e.conversationId]: e }
      }));
    const onNotification = () =>
      queryClient.invalidateQueries({ queryKey: ['notifications'] });

    socket.on(REALTIME_EVENTS.messageCreated, onMessage);
    socket.on(REALTIME_EVENTS.conversationUpdated, onConversation);
    socket.on(REALTIME_EVENTS.copilotSuggestion, onSuggestion);
    socket.on('notification.created', onNotification);
    return () => {
      socket.off(REALTIME_EVENTS.messageCreated, onMessage);
      socket.off(REALTIME_EVENTS.conversationUpdated, onConversation);
      socket.off(REALTIME_EVENTS.copilotSuggestion, onSuggestion);
      socket.off('notification.created', onNotification);
      closeSocket();
    };
  }, [queryClient]);
}
