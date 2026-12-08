export const CONVERSATION_STATUSES = ['OPEN', 'PENDING', 'RESOLVED'] as const;
export type ConversationStatus = (typeof CONVERSATION_STATUSES)[number];
export const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  OPEN: 'Ouverte',
  PENDING: 'En attente',
  RESOLVED: 'Résolue',
};

export const PRIORITIES = ['LOW', 'NORMAL', 'HIGH', 'URGENT'] as const;
export type Priority = (typeof PRIORITIES)[number];

/** AUTO : l'IA répond seule · COPILOT : l'IA propose, un humain envoie · OFF : humain uniquement. */
export const AI_MODES = ['AUTO', 'COPILOT', 'OFF'] as const;
export type AiMode = (typeof AI_MODES)[number];
